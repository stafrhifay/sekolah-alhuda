/* Adapter: menyediakan antarmuka db / user / downloads yang dipakai app.js,
   diimplementasikan di atas Supabase (Postgres + Auth + Realtime).
   Semua dokumen disimpan di satu tabel: docs(col, id, data). */
(function () {
  'use strict';
  const cfg = window.APP_CONFIG || {};
  window.__configOk = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && !/GANTI-DENGAN/.test(cfg.SUPABASE_URL + cfg.SUPABASE_ANON_KEY));
  if (!window.__configOk || !window.supabase) return;

  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true }
  });
  let UID = null, PROFILE = null;

  function mapErr(e) {
    const err = new Error((e && e.message) || 'error');
    const c = e && e.code, st = e && e.status;
    if (c === '42501' || st === 401 || st === 403) err.code = 'not_granted';
    else if (/fetch|network/i.test(err.message)) err.code = 'unavailable';
    else err.code = c || 'error';
    return err;
  }
  const wrap = r => ({ id: r.id, exists: true, data: () => r.data });

  /* ---------- Baca + realtime ---------- */
  async function fetchCol(col, id) {
    const out = [], size = 1000; let from = 0;
    for (;;) {
      let q = sb.from('docs').select('id,data').eq('col', col).order('id').range(from, from + size - 1);
      if (id != null) q = q.eq('id', id);
      const { data, error } = await q;
      if (error) throw error;
      out.push(...data);
      if (data.length < size) break;
      from += size;
    }
    return out;
  }
  const listeners = [];
  let channel = null;

  function emit(l, changes) {
    if (l.id != null) {
      const r = l.rows.get(l.id);
      l.cb({ id: l.id, exists: !!r, data: () => (r ? r.data : undefined) });
    } else {
      l.cb({ docs: [...l.rows.values()].map(wrap), docChanges: () => changes });
    }
  }
  async function sync(l) {
    if (l.dead) return;
    if (l.busy) { l.again = true; return; }
    l.busy = true;
    try {
      const rows = await fetchCol(l.col, l.id);
      const next = new Map(rows.map(r => [r.id, r]));
      if (l.first) { l.first = false; l.rows = next; emit(l, []); }
      else {
        const changes = [];
        next.forEach((r, id) => {
          const p = l.rows.get(id);
          if (!p) changes.push({ type: 'added', doc: wrap(r) });
          else if (JSON.stringify(p.data) !== JSON.stringify(r.data)) changes.push({ type: 'modified', doc: wrap(r) });
        });
        l.rows.forEach((r, id) => { if (!next.has(id)) changes.push({ type: 'removed', doc: wrap(r) }); });
        l.rows = next;
        if (changes.length || l.id != null) emit(l, changes);
      }
    } catch (e) { if (l.err) l.err(mapErr(e)); }
    l.busy = false;
    if (l.again) { l.again = false; sync(l); }
  }
  function onChange(p) {
    const ev = p.eventType, rec = ev === 'DELETE' ? p.old : p.new;
    if (!rec) return;
    listeners.forEach(l => {
      if (l.col !== rec.col || (l.id != null && l.id !== rec.id)) return;
      if (l.first || l.busy || (ev !== 'DELETE' && rec.data === undefined)) { sync(l); return; }
      const prev = l.rows.get(rec.id);
      let changes;
      if (ev === 'DELETE') { if (!prev) return; l.rows.delete(rec.id); changes = [{ type: 'removed', doc: wrap(prev) }]; }
      else { const row = { id: rec.id, data: rec.data }; l.rows.set(rec.id, row); changes = [{ type: prev ? 'modified' : 'added', doc: wrap(row) }]; }
      emit(l, changes);
    });
  }
  function ensureChannel() {
    if (channel) return;
    channel = sb.channel('docs-all')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, onChange)
      .subscribe(status => { if (status === 'SUBSCRIBED') listeners.forEach(sync); });
  }
  function listen(col, id, cb, err) {
    const l = { col, id, cb, err, rows: new Map(), first: true, busy: false, again: false, dead: false };
    listeners.push(l); ensureChannel(); sync(l);
    return () => { l.dead = true; const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
  }

  /* ---------- Tulis (dikumpulkan dalam satu permintaan) ---------- */
  let queue = [], timer = null;
  function enqueue(col, id, data) {
    return new Promise((res, rej) => {
      queue.push({ col, id, data, res, rej });
      if (!timer) timer = setTimeout(drain, 40);
    });
  }
  const rowOf = i => ({ col: i.col, id: i.id, data: i.data, updated_at: new Date().toISOString() });
  async function drain() {
    const items = queue; queue = []; timer = null;
    if (!items.length) return;
    const { error } = await sb.from('docs').upsert(items.map(rowOf), { onConflict: 'col,id' });
    if (!error) { items.forEach(i => i.res()); return; }
    if (items.length === 1) { items[0].rej(mapErr(error)); return; }
    await Promise.all(items.map(async i => {
      const r = await sb.from('docs').upsert(rowOf(i), { onConflict: 'col,id' });
      r.error ? i.rej(mapErr(r.error)) : i.res();
    }));
  }

  function docRef(col, id) {
    return {
      set: data => enqueue(col, id, data),
      delete: async () => {
        const { error } = await sb.from('docs').delete().eq('col', col).eq('id', id);
        if (error) throw mapErr(error);
      },
      get: async () => {
        const rows = await fetchCol(col, id);
        return { id, exists: rows.length > 0, data: () => (rows[0] ? rows[0].data : undefined) };
      },
      onSnapshot: (cb, err) => listen(col, id, cb, err)
    };
  }
  const CL = {
    collection: name => ({ doc: id => docRef(name, id), onSnapshot: (cb, err) => listen(name, null, cb, err) }),
    doc: path => { const i = path.indexOf('/'); return docRef(path.slice(0, i), path.slice(i + 1)); }
  };

  /* ---------- Pengguna ---------- */
  async function myProfile() {
    if (PROFILE) return PROFILE;
    const { data } = await sb.from('profiles').select('id,name,email,is_owner').eq('id', UID).maybeSingle();
    PROFILE = data || { id: UID, name: '', is_owner: false };
    return PROFILE;
  }
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const UAPI = {
    id: async () => UID,
    me: async () => { const p = await myProfile(); return { name: p.name || p.email || '' }; },
    isOwner: async () => !!(await myProfile()).is_owner,
    canEdit: async () => false,
    profiles: async ids => {
      const list = (ids || []).filter(x => UUID.test(x)); const o = {};
      if (!list.length) return o;
      const { data, error } = await sb.from('profiles').select('id,name,email').in('id', list);
      if (error) throw error;
      data.forEach(p => { o[p.id] = { name: p.name || p.email || '' }; });
      return o;
    }
  };

  /* ---------- Unduhan ---------- */
  const DLAPI = {
    save: async ({ filename, data }) => {
      const ext = (String(filename).split('.').pop() || '').toLowerCase();
      let body = ext === 'csv' ? '\ufeff' + data : data;
      let type = ext === 'json' ? 'application/json' : 'text/csv';
      if (ext === 'pdf' && typeof data === 'string' && data.startsWith('__PDF_BASE64__:')) {
        const binary = atob(data.slice('__PDF_BASE64__:'.length));
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        body = bytes;
        type = 'application/pdf';
      }
      const url = URL.createObjectURL(new Blob([body], { type }));
      const a = document.createElement('a'); a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  };

  window.claude = {
    use: async name => {
      if (name === 'db') return CL;
      if (name === 'user') return UAPI;
      if (name === 'downloads') return DLAPI;
      throw new Error('unsupported: ' + name);
    }
  };

  /* ---------- Autentikasi ---------- */
  window.Auth = {
    async session() { const { data } = await sb.auth.getSession(); return data.session; },
    async start() { const s = await this.session(); UID = s ? s.user.id : null; PROFILE = null; return !!UID; },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async signUp(name, email, password) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name } } });
      if (error) throw error;
      return !!data.session;
    },
    async reset(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
      if (error) throw error;
    },
    async signOut() { await sb.auth.signOut(); location.reload(); }
  };
  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && UID) location.reload(); });
})();
