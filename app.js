(function () {
  "use strict";
  /* ---------- Pembantu DOM (data pengguna hanya lewat textContent/value, tidak lewat innerHTML) ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  function h(tag, attrs) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (k === "value") e.value = v;
      else if (k === "checked") e.checked = true;
      else if (k === "disabled") e.disabled = true;
      else e.setAttribute(k, v === true ? "" : String(v));
    }
    for (let i = 2; i < arguments.length; i++) {
      const kids = [].concat(arguments[i]).flat(Infinity);
      for (const c of kids) {
        if (c == null || c === false) continue;
        e.append(c.nodeType ? c : document.createTextNode(String(c)));
      }
    }
    return e;
  }
  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const pad2 = (n) => String(n).padStart(2, "0");
  const today = () => new Date().toLocaleDateString("sv-SE");
  const MONTHS = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  function fmtDate(s) {
    if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return s || "—";
    const a = s.split("-").map(Number);
    return a[2] + " " + MONTHS[a[1] - 1] + " " + a[0];
  }
  const fmtNum = (n) => new Intl.NumberFormat("id-ID").format(n);
  const f1 = (v) =>
    v == null
      ? "—"
      : v.toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
  const avg = (a) =>
    a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const byNama = (a, b) => String(a.nama).localeCompare(String(b.nama), "id");
  function toast(msg) {
    const r = $("#toast-root");
    r.textContent = "";
    const t = h("div", { class: "toast", role: "status", text: msg });
    r.append(t);
    setTimeout(() => {
      if (t.parentNode) t.remove();
    }, 3200);
  }
  function modal(title, body, opts) {
    opts = opts || {};
    const prev = document.activeElement;
    const ov = h("div", { class: "ov" });
    function close() {
      ov.remove();
      document.removeEventListener("keydown", onKey, true);
      if (prev && prev.focus)
        try {
          prev.focus();
        } catch (e) {}
      if (opts.onclose) opts.onclose();
    }
    function onKey(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    }
    const box = h(
      "div",
      {
        class: "modal" + (opts.wide ? " wide" : ""),
        role: "dialog",
        "aria-modal": "true",
        "aria-label": title,
      },
      h(
        "div",
        { class: "m-head" },
        h("h2", { text: title }),
        h("button", {
          class: "btn ghost sm",
          type: "button",
          text: "Tutup",
          onclick: close,
        }),
      ),
      h("div", { class: "m-body" }, body),
    );
    ov.append(box);
    $("#modal-root").append(ov);
    document.addEventListener("keydown", onKey, true);
    const first = box.querySelector(
      "input:not([type=hidden]),select,textarea,button.primary",
    );
    if (first) first.focus();
    return { close, box };
  }
  function confirmBox(msg, okText, danger) {
    return new Promise((res) => {
      let done = false;
      const fin = (v) => {
        if (!done) {
          done = true;
          res(v);
        }
      };
      const m = modal(
        "Konfirmasi",
        h(
          "div",
          { style: "display:flex;flex-direction:column;gap:14px" },
          h("p", { text: msg }),
          h(
            "div",
            { class: "row end" },
            h("button", {
              class: "btn",
              type: "button",
              text: "Batal",
              onclick: () => {
                fin(false);
                m.close();
              },
            }),
            h("button", {
              class: "btn " + (danger ? "danger" : "primary"),
              type: "button",
              text: okText || "Lanjutkan",
              onclick: () => {
                fin(true);
                m.close();
              },
            }),
          ),
        ),
        { onclose: () => fin(false) },
      );
    });
  }
  function emptyCard(t, s, btn) {
    return h(
      "div",
      { class: "card" },
      h(
        "div",
        { class: "empty" },
        h("b", { text: t }),
        h("span", { text: s }),
        btn ? h("div", { style: "margin-top:12px" }, btn) : null,
      ),
    );
  }

  /* ---------- Ikon (digambar lewat kode) ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const circ = (x, y, r) =>
    "M" +
    (x - r) +
    " " +
    y +
    "a" +
    r +
    " " +
    r +
    " 0 1 0 " +
    2 * r +
    " 0a" +
    r +
    " " +
    r +
    " 0 1 0 " +
    -2 * r +
    " 0";
  const USERS = [
    circ(9, 8, 3.5),
    "M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5",
    circ(17, 9, 2.5),
    "M17 14.5c3 0 5 1.8 5 4.5",
  ];
  const IC = {
    program: [
      "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
      "M3 10h18",
      "M8 3v4",
      "M16 3v4",
      "M8 14h2",
      "M13 14h3",
    ],
    kurikulum: [
      "M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z",
      "M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z",
    ],
    kesiswaan: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M9 12l2 2 4-4"],
    absensi: [
      "M9 3h6v3H9z",
      "M7 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1",
      "M9 14l2 2 4-4",
    ],
    sarpras: [
      "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17",
      "M3 21h18",
      "M9 7h2",
      "M13 7h2",
      "M9 11h2",
      "M13 11h2",
      "M10 21v-4h4v4",
    ],
    pendidik: [circ(12, 8, 4), "M4 21c0-4 3.6-6 8-6s8 2 8 6"],
    siswa: USERS,
    sosial: USERS,
    alumni: [
      "M2 9l10-5 10 5-10 5z",
      "M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5",
      "M22 9v6",
    ],
    evaluasi: ["M3 21h18", "M6 21V12", "M11 21V5", "M16 21v-9", "M21 21v-5"],
    buku: [
      "M5 4a1 1 0 0 1 1-1h11a2 2 0 0 1 2 2v14H7a2 2 0 0 0-2 2z",
      "M5 19a2 2 0 0 1 2-2h12",
    ],
    hitung: [
      "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z",
      "M8 6h8",
      "M8 11h.01",
      "M12 11h.01",
      "M16 11h.01",
      "M8 15h.01",
      "M12 15h.01",
      "M16 15h.01",
      "M8 19h.01",
      "M12 19h.01",
    ],
    sains: [
      "M9 3h6",
      "M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3",
      "M7.5 15h9",
    ],
    hayati: ["M5 19c0-8 5-14 15-14 0 10-6 15-14 15", "M5 19l7-7"],
    bumi: [
      circ(12, 12, 9),
      "M3 12h18",
      "M12 3c3 3 3 15 0 18",
      "M12 3c-3 3-3 15 0 18",
    ],
    bahasa: [
      "M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5A8 8 0 1 1 21 12z",
      "M9 10h6",
      "M9 14h4",
    ],
    agama: ["M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"],
    tulis: ["M4 20l1-4L16 5l3 3L8 19z", "M14 7l3 3"],
    musik: ["M9 18V5l11-2v13", circ(6, 18, 3), circ(17, 16, 3)],
    olahraga: [
      circ(12, 12, 9),
      "M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8",
      "M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8",
      "M12 3v18",
    ],
    komputer: [
      "M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
      "M8 21h8",
      "M12 17v4",
    ],
    seni: [
      "M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.5-1.3.3-2.3 1.7-2.3H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z",
      "M8 11h.01",
      "M12 7.5h.01",
      "M16 11h.01",
    ],
    sejarah: [circ(12, 12, 9), "M12 7v5l3 2"],
  };
  function icon(name) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("class", "sv");
    (IC[name] || IC.buku).forEach((d) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      s.append(p);
    });
    return s;
  }
  function logoSVG() {
    return h("img", {
      class: "logo",
      src: "logo.png?v=2",
      alt: "Logo SMPIT Al-Huda",
      width: "44",
      height: "44",
    });
  }
  const MAPEL_ICONS = {
    buku: "Buku",
    hitung: "Hitung",
    sains: "Sains",
    hayati: "Hayati",
    bumi: "Bumi",
    bahasa: "Bahasa",
    agama: "Agama",
    tulis: "Menulis",
    musik: "Musik",
    olahraga: "Olahraga",
    komputer: "Komputer",
    seni: "Seni",
    sejarah: "Sejarah",
    sosial: "Sosial",
  };
  const TONES = ["g", "b", "a", "r", "v", "t"];

  /* ---------- Penyimpanan (localStorage perangkat ini) ---------- */
  const KEY = "smpit-alhuda-v2",
    OLDKEY = "smpit-alhuda-v1";
  let memOnly = false;
  const TABLES = [
    "kegiatan",
    "program",
    "kelas",
    "mapel",
    "nilai",
    "guru",
    "siswa",
    "absensi",
    "pelanggaran",
    "prestasi",
    "inventaris",
    "pinjam",
    "kerusakan",
    "perbaikan",
    "alumni",
    "jurnal",
    "konseling",
  ];
  function emptyDB() {
    const t = {};
    TABLES.forEach((k) => (t[k] = []));
    return { v: 2, users: [], log: [], t };
  }
  function normalize(d) {
    const e = emptyDB();
    if (!d || typeof d !== "object") return e;
    if (Array.isArray(d.users)) e.users = d.users;
    if (Array.isArray(d.log)) e.log = d.log;
    TABLES.forEach((k) => {
      if (d.t && Array.isArray(d.t[k]))
        e.t[k] = d.t[k].filter((r) => r && typeof r === "object");
    });
    return e;
  }
  let SHARED = false,
    db,
    session = null,
    idleTimer = null,
    saveTimer = null;
  function load() {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return normalize(JSON.parse(s));
      const o = localStorage.getItem(OLDKEY);
      if (o) {
        const od = JSON.parse(o);
        const n = emptyDB();
        if (od && Array.isArray(od.users)) n.users = od.users;
        ["siswa", "guru", "kelas"].forEach((k) => {
          if (od.t && Array.isArray(od.t[k])) n.t[k] = od.t[k];
        });
        return n;
      }
    } catch (e) {
      memOnly = true;
    }
    return emptyDB();
  }
  function save() {
    clearTimeout(saveTimer);
    if (SHARED) {
      queueFlush(0);
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {
      if (!memOnly) {
        memOnly = true;
        toast(
          "Penyimpanan peramban tidak tersedia. Data hanya bertahan selama halaman terbuka. Unduh cadangan.",
        );
      }
    }
  }
  function saveSoon() {
    if (SHARED) {
      queueFlush(400);
      return;
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 400);
  }
  window.addEventListener("pagehide", () => {
    if (db) save();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && db) save();
  });
  function logAct(a, d) {
    if (SHARED) return;
    db.log.push({
      t: new Date().toISOString(),
      u: session ? session.username : "-",
      a,
      d,
    });
    if (db.log.length > 500) db.log.splice(0, db.log.length - 500);
  }

  /* ---------- Kata sandi: PBKDF2 + salt acak (tidak pernah disimpan polos) ---------- */
  const enc = new TextEncoder();
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function hashPw(pw, saltB64) {
    const salt = saltB64
      ? unb64(saltB64)
      : crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(pw),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
      key,
      256,
    );
    return { salt: b64(salt), hash: b64(bits) };
  }

  /* ---------- Peran dan skema data ---------- */
  const ROLES = {
    admin: "Administrator",
    kurikulum: "Bidang Kurikulum",
    kesiswaan: "Bidang Kesiswaan",
    sarpras: "Bidang Sarana Prasarana",
    guru: "Guru",
  };
  const TA = /^\d{4}\/\d{4}$/;
  const KODE = [
    { k: "A", l: "Alpa" },
    { k: "S", l: "Sakit" },
    { k: "SP", l: "Sakit Pulang" },
    { k: "I", l: "Izin" },
    { k: "IP", l: "Izin Pulang" },
    { k: "H", l: "Hadir" },
    { k: "D", l: "Dispensasi" },
  ];
  const KOMP = ["tugas", "uh", "pts", "pas"];
  const KOMP_L = { tugas: "Tugas", uh: "UH", pts: "PTS", pas: "PAS" };
  const CAT_TONE = {
    "Hari Libur": "r",
    "Ujian/Asesmen": "a",
    "Kegiatan Sekolah": "t",
    Rapat: "b",
    "Kegiatan Belajar Mengajar": "g",
    Lainnya: "v",
  };
  const STAGES = ["Dilaporkan", "Diverifikasi", "Dalam Perbaikan", "Selesai"];
  const COND_T = { Baik: "good", "Rusak Ringan": "warn", "Rusak Berat": "bad" };
  const LEVEL_T = { Ringan: "info", Sedang: "warn", Berat: "bad" };
  const STAT_T = {
    Aktif: "good",
    Lulus: "info",
    Pindah: "warn",
    Keluar: "warn",
    Dipinjam: "warn",
    Dikembalikan: "good",
    Dilaporkan: "bad",
    Diverifikasi: "warn",
    "Dalam Perbaikan": "info",
    Selesai: "good",
    Rencana: "info",
    Berjalan: "warn",
    Direncanakan: "info",
    Dikerjakan: "warn",
    Ditunda: "bad",
    Terbuka: "bad",
    Diproses: "warn",
    "Dalam proses": "warn",
    Dirujuk: "info",
  };
  function akhir(n) {
    const v = KOMP.map((k) => n[k]).filter((x) => typeof x === "number");
    return v.length ? avg(v) : null;
  }
  const kelasById = (id) => db.t.kelas.find((k) => k.id === id);
  const sortedKelas = () =>
    db.t.kelas
      .slice()
      .sort((a, b) =>
        String(a.nama).localeCompare(String(b.nama), "id", { numeric: true }),
      );
  const LBL = {
    siswa: (r) =>
      r.nama +
      (r.kelas && kelasById(r.kelas) ? " · " + kelasById(r.kelas).nama : ""),
    kelas: (r) => r.nama,
    guru: (r) => r.nama,
    mapel: (r) =>
      r.nama +
      (r.kelas && kelasById(r.kelas) ? " · " + kelasById(r.kelas).nama : ""),
    inventaris: (r) => r.kode + " — " + r.nama,
    kerusakan: (r) =>
      r.tgl +
      " · " +
      ((db.t.inventaris.find((x) => x.id === r.barang) || {}).nama ||
        r.lokasi ||
        "kerusakan"),
  };
  function refLabel(to, id) {
    const r = db.t[to].find((x) => x.id === id);
    return r ? LBL[to](r) : null;
  }
  const siswaKelas = (r) => {
    const s = db.t.siswa.find((x) => x.id === r.siswa);
    return (s && s.kelas) || "";
  };
  const mapelKelas = (r) => {
    const m = db.t.mapel.find((x) => x.id === r.mapel);
    return (m && m.kelas) || "";
  };
  /* ---------- Definisi tabel ---------- */
  const F = (k, label, type, o) => Object.assign({ k, label, type }, o || {});
  const sel = (k, label, opts, o) =>
    F(k, label, "select", Object.assign({ opts }, o || {}));
  const ref = (k, label, to, o) =>
    F(k, label, "ref", Object.assign({ to }, o || {}));
  const STAFF = ["kurikulum", "kesiswaan", "sarpras"];
  const ENT = {
    kegiatan: {
      key: "kegiatan",
      title: "Kalender Pendidikan",
      w: STAFF,
      cols: ["mulai", "selesai", "judul", "kategori"],
      sort: { k: "mulai" },
      filters: ["kategori"],
      fields: [
        F("judul", "Nama kegiatan", "text", { req: 1 }),
        sel("kategori", "Kategori", Object.keys(CAT_TONE), { req: 1 }),
        F("mulai", "Tanggal mulai", "date", { req: 1 }),
        F("selesai", "Tanggal selesai (kosongkan jika sehari)", "date"),
        F("ket", "Keterangan", "textarea"),
      ],
      check: (d) =>
        d.mulai && d.selesai && d.selesai < d.mulai
          ? { selesai: "Tanggal selesai tidak boleh sebelum tanggal mulai" }
          : {},
    },
    program: {
      key: "program",
      title: "Program Kerja Sekolah",
      w: STAFF,
      cols: ["nama", "bidang", "pj", "waktu", "status"],
      sort: { k: "nama" },
      filters: ["bidang", "status"],
      fields: [
        F("nama", "Nama program", "text", { req: 1 }),
        sel(
          "bidang",
          "Bidang",
          [
            "Kurikulum",
            "Kesiswaan",
            "Sarana Prasarana",
            "Humas",
            "Keagamaan",
            "Lainnya",
          ],
          { req: 1 },
        ),
        F("pj", "Penanggung jawab", "text"),
        F("waktu", "Waktu pelaksanaan (contoh: Semester Ganjil)", "text"),
        F("ket", "Keterangan", "textarea"),
        sel("status", "Status", ["Rencana", "Berjalan", "Selesai"], {
          req: 1,
          pill: 1,
        }),
      ],
    },
    kelas: {
      key: "kelas",
      title: "Data Kelas",
      w: ["kurikulum", "kesiswaan"],
      cols: ["nama", "tingkat", "wali", "tahunAjaran"],
      unique: ["nama"],
      sort: { k: "nama" },
      fields: [
        F("nama", "Nama kelas (contoh: 7A)", "text", { req: 1, max: 30 }),
        sel("tingkat", "Tingkat", ["7", "8", "9"], { req: 1 }),
        ref("wali", "Wali kelas", "guru"),
        F("tahunAjaran", "Tahun ajaran (contoh: 2026/2027)", "text", {
          req: 1,
          pattern: TA,
          hint: "Gunakan format 2026/2027",
        }),
      ],
    },
    mapel: {
      key: "mapel",
      title: "Mata Pelajaran",
      w: ["kurikulum"],
      cols: ["nama", "kelas", "guru", "jam", "kkm"],
      sort: { k: "nama" },
      classOf: (r) => r.kelas,
      fields: [
        ref("kelas", "Kelas", "kelas", { req: 1 }),
        F("nama", "Nama mata pelajaran", "text", { req: 1 }),
        F("kode", "Kode (opsional)", "text", { max: 20 }),
        ref("guru", "Guru pengampu", "guru"),
        F("jam", "Jam pelajaran per minggu", "number", {
          min: 0,
          max: 60,
          int: 1,
        }),
        F(
          "kkm",
          "Batas ketuntasan (opsional, sesuai kebijakan sekolah)",
          "number",
          { min: 0, max: 100 },
        ),
        F("ikon", "Ikon", "icon"),
      ],
      check: (d, id) =>
        d.kelas &&
        d.nama &&
        db.t.mapel.some(
          (r) =>
            r.id !== id &&
            r.kelas === d.kelas &&
            String(r.nama).toLowerCase() === String(d.nama).toLowerCase(),
        )
          ? { nama: "Mata pelajaran ini sudah ada di kelas tersebut" }
          : {},
    },
    nilai: {
      key: "nilai",
      title: "Data Nilai",
      w: ["kurikulum", "guru"],
      cols: [
        "siswa",
        "mapel",
        "semester",
        "tugas",
        "uh",
        "pts",
        "pas",
        "akhir",
      ],
      sort: { k: "siswa" },
      classOf: mapelKelas,
      filters: ["semester"],
      extra: {
        akhir: {
          k: "akhir",
          label: "Nilai akhir",
          type: "number",
          get: (r) => akhir(r),
        },
      },
      upsert: (a, b) =>
        a.mapel === b.mapel && a.siswa === b.siswa && a.semester === b.semester,
      fields: [
        ref("mapel", "Mata pelajaran (nama · kelas)", "mapel", { req: 1 }),
        ref("siswa", "Siswa", "siswa", { req: 1 }),
        sel("semester", "Semester", ["Ganjil", "Genap"], { req: 1 }),
        F("tugas", "Tugas", "number", { min: 0, max: 100 }),
        F("uh", "UH (ulangan harian)", "number", { min: 0, max: 100 }),
        F("pts", "PTS", "number", { min: 0, max: 100 }),
        F("pas", "PAS", "number", { min: 0, max: 100 }),
      ],
      check: (d, id) => {
        const e = {};
        const m = db.t.mapel.find((x) => x.id === d.mapel),
          s = db.t.siswa.find((x) => x.id === d.siswa);
        if (m && s && s.kelas !== m.kelas)
          e.siswa = "Siswa ini tidak berada di kelas mata pelajaran tersebut";
        if (
          d.mapel &&
          d.siswa &&
          d.semester &&
          db.t.nilai.some(
            (r) =>
              r.id !== id &&
              r.mapel === d.mapel &&
              r.siswa === d.siswa &&
              r.semester === d.semester,
          )
        )
          e.semester = "Nilai siswa ini untuk semester tersebut sudah ada";
        return e;
      },
    },
    guru: {
      key: "guru",
      title: "Profil Pendidik",
      w: ["kurikulum"],
      cols: ["nama", "nip", "jabatan", "mapel", "status"],
      sort: { k: "nama" },
      filters: ["status"],
      fields: [
        F("nama", "Nama lengkap", "text", { req: 1 }),
        F("nip", "NIP/NIY (opsional)", "text", {
          pattern: /^[0-9A-Za-z.\-\s]{3,30}$/,
          hint: "3 sampai 30 karakter",
        }),
        sel("jk", "Jenis kelamin", ["L", "P"]),
        F("tempatLahir", "Tempat lahir", "text"),
        F("tglLahir", "Tanggal lahir", "date", { sens: 1 }),
        sel("pendidikan", "Pendidikan terakhir", [
          "SMA/sederajat",
          "D3",
          "S1",
          "S2",
          "S3",
        ]),
        F("bidang", "Program studi/bidang keahlian", "text"),
        F("jabatan", "Jabatan/tugas tambahan", "text"),
        F("mapel", "Mata pelajaran yang diampu", "text"),
        sel("status", "Status kepegawaian", ["Tetap", "Kontrak", "Honorer"], {
          pill: 1,
        }),
        F("tmt", "Mulai bertugas", "date"),
        F("telp", "Telepon", "text", {
          pattern: /^[0-9+\-\s]{6,20}$/,
          hint: "Hanya angka, spasi, + dan -",
          sens: 1,
        }),
        F("email", "Email", "text", {
          pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          hint: "Format email tidak valid",
          sens: 1,
        }),
        F("alamat", "Alamat", "textarea", { sens: 1 }),
      ],
    },
    siswa: {
      key: "siswa",
      title: "Data Siswa",
      w: ["kesiswaan"],
      cols: ["nis", "nama", "jk", "kelas", "status"],
      unique: ["nis"],
      sort: { k: "nama" },
      classOf: (r) => r.kelas,
      filters: ["status"],
      fields: [
        F("nis", "NIS", "text", {
          req: 1,
          pattern: /^\d{3,20}$/,
          hint: "NIS berupa angka, 3 sampai 20 digit",
        }),
        F("nisn", "NISN", "text", {
          pattern: /^\d{10}$/,
          hint: "NISN terdiri dari 10 digit angka",
          sens: 1,
        }),
        F("nama", "Nama lengkap", "text", { req: 1 }),
        sel("jk", "Jenis kelamin", ["L", "P"], { req: 1 }),
        ref("kelas", "Kelas", "kelas"),
        F("tglLahir", "Tanggal lahir", "date", { sens: 1 }),
        F("wali", "Nama orang tua/wali", "text", { sens: 1 }),
        F("telp", "Telepon orang tua/wali", "text", {
          pattern: /^[0-9+\-\s]{6,20}$/,
          hint: "Hanya angka, spasi, + dan -",
          sens: 1,
        }),
        F("alamat", "Alamat", "textarea", { sens: 1 }),
        sel("status", "Status", ["Aktif", "Lulus", "Pindah", "Keluar"], {
          req: 1,
          pill: 1,
        }),
      ],
    },
    absensi: {
      key: "absensi",
      title: "Data Absensi",
      w: ["kesiswaan", "guru"],
      cols: ["tgl", "siswa", "kode", "ket"],
      sort: { k: "tgl", dir: -1 },
      classOf: siswaKelas,
      filters: ["kode"],
      upsert: (a, b) => a.siswa === b.siswa && a.tgl === b.tgl,
      fields: [
        F("tgl", "Tanggal", "date", { req: 1 }),
        ref("siswa", "Siswa", "siswa", { req: 1 }),
        sel(
          "kode",
          "Kode",
          KODE.map((x) => x.k),
          { req: 1 },
        ),
        F("ket", "Keterangan", "text"),
      ],
      check: (d, id) =>
        d.tgl &&
        d.siswa &&
        db.t.absensi.some(
          (r) => r.id !== id && r.tgl === d.tgl && r.siswa === d.siswa,
        )
          ? { siswa: "Absensi siswa ini pada tanggal tersebut sudah ada" }
          : {},
    },
    pelanggaran: {
      key: "pelanggaran",
      title: "Pelanggaran Siswa",
      w: ["kesiswaan"],
      cols: ["tgl", "siswa", "pelanggaran", "kategori", "poin", "tindakan"],
      sort: { k: "tgl", dir: -1 },
      classOf: siswaKelas,
      filters: ["kategori"],
      fields: [
        F("tgl", "Tanggal", "date", { req: 1 }),
        ref("siswa", "Siswa", "siswa", { req: 1 }),
        F("pelanggaran", "Jenis pelanggaran", "text", { req: 1 }),
        sel("kategori", "Kategori", ["Ringan", "Sedang", "Berat"], {
          pill: 1,
          tone: LEVEL_T,
        }),
        F("poin", "Poin (opsional, sesuai tata tertib sekolah)", "number", {
          min: 0,
          max: 1000,
        }),
        F("tindakan", "Tindakan/pembinaan", "text"),
        F("pencatat", "Pencatat", "text"),
      ],
    },
    prestasi: {
      key: "prestasi",
      title: "Prestasi Siswa",
      w: ["kesiswaan"],
      cols: ["tgl", "siswa", "nama", "bidang", "tingkat", "peringkat"],
      sort: { k: "tgl", dir: -1 },
      classOf: siswaKelas,
      filters: ["bidang", "tingkat"],
      fields: [
        F("tgl", "Tanggal", "date", { req: 1 }),
        ref("siswa", "Siswa", "siswa", { req: 1 }),
        F("nama", "Nama lomba/prestasi", "text", { req: 1 }),
        sel("bidang", "Bidang", [
          "Akademik",
          "Non-akademik",
          "Keagamaan",
          "Olahraga",
          "Seni",
        ]),
        sel("tingkat", "Tingkat", [
          "Sekolah",
          "Kecamatan",
          "Kabupaten/Kota",
          "Provinsi",
          "Nasional",
          "Internasional",
        ]),
        F("peringkat", "Peringkat/juara", "text"),
        F("ket", "Keterangan", "text"),
      ],
    },
    inventaris: {
      key: "inventaris",
      title: "Inventaris Sekolah",
      w: ["sarpras"],
      cols: ["kode", "nama", "kategori", "lokasi", "jumlah", "kondisi"],
      unique: ["kode"],
      sort: { k: "kode" },
      filters: ["kategori", "kondisi"],
      fields: [
        F("kode", "Kode barang", "text", { req: 1, max: 40 }),
        F("nama", "Nama barang", "text", { req: 1 }),
        sel("kategori", "Kategori", [
          "Perabot",
          "Elektronik",
          "Alat Laboratorium",
          "Alat Olahraga",
          "Buku dan Perpustakaan",
          "Bangunan/Ruang",
          "Kendaraan",
          "Lainnya",
        ]),
        F("lokasi", "Lokasi/ruang", "text"),
        F("jumlah", "Jumlah", "number", {
          req: 1,
          min: 0,
          max: 100000,
          int: 1,
        }),
        sel("kondisi", "Kondisi", Object.keys(COND_T), {
          req: 1,
          pill: 1,
          tone: COND_T,
        }),
        F("tahun", "Tahun perolehan", "number", {
          min: 1950,
          max: 2100,
          int: 1,
          raw: 1,
        }),
        F("sumber", "Sumber dana/perolehan", "text"),
        F("ket", "Keterangan", "text"),
      ],
    },
    pinjam: {
      key: "pinjam",
      title: "Peminjaman Barang",
      w: ["sarpras"],
      cols: [
        "barang",
        "jumlah",
        "peminjam",
        "tglPinjam",
        "tglKembali",
        "status",
      ],
      sort: { k: "tglPinjam", dir: -1 },
      filters: ["status"],
      fields: [
        ref("barang", "Barang", "inventaris", { req: 1 }),
        F("jumlah", "Jumlah", "number", {
          req: 1,
          min: 1,
          max: 100000,
          int: 1,
        }),
        F("peminjam", "Peminjam", "text", { req: 1 }),
        F("tglPinjam", "Tanggal pinjam", "date", { req: 1 }),
        F("tglKembali", "Tanggal kembali", "date"),
        sel("status", "Status", ["Dipinjam", "Dikembalikan"], {
          req: 1,
          pill: 1,
          tone: STAT_T,
        }),
      ],
      check: (d, id) => {
        const e = {};
        if (d.tglPinjam && d.tglKembali && d.tglKembali < d.tglPinjam)
          e.tglKembali = "Tanggal kembali tidak boleh sebelum tanggal pinjam";
        const it = db.t.inventaris.find((x) => x.id === d.barang);
        if (it && typeof d.jumlah === "number" && d.status === "Dipinjam") {
          const out = db.t.pinjam
            .filter(
              (r) =>
                r.id !== id && r.barang === d.barang && r.status === "Dipinjam",
            )
            .reduce((a, r) => a + (r.jumlah || 0), 0);
          if (d.jumlah + out > it.jumlah)
            e.jumlah =
              "Stok tidak cukup. Tersedia " + Math.max(0, it.jumlah - out);
        }
        return e;
      },
    },
    kerusakan: {
      key: "kerusakan",
      title: "Data Kerusakan",
      w: ["sarpras", "guru"],
      cols: ["tgl", "barang", "lokasi", "uraian", "tingkat", "status"],
      sort: { k: "tgl", dir: -1 },
      filters: ["status", "tingkat"],
      fields: [
        F("tgl", "Tanggal lapor", "date", { req: 1 }),
        ref("barang", "Barang (opsional)", "inventaris"),
        F("lokasi", "Lokasi/ruang", "text"),
        F("uraian", "Uraian kerusakan", "textarea", { req: 1 }),
        sel("tingkat", "Tingkat kerusakan", ["Ringan", "Sedang", "Berat"], {
          req: 1,
          pill: 1,
          tone: LEVEL_T,
        }),
        F("pelapor", "Pelapor", "text"),
        sel("status", "Tahap penanganan", STAGES, {
          req: 1,
          pill: 1,
          tone: STAT_T,
        }),
      ],
      hook: (old, nw) => {
        nw.riwayat =
          old && Array.isArray(old.riwayat) ? old.riwayat.slice() : [];
        if (!old || old.status !== nw.status)
          nw.riwayat.push({
            t: new Date().toISOString(),
            s: nw.status,
            c: old ? "Diubah lewat formulir" : "Laporan dibuat",
          });
        if (nw.riwayat.length > 60)
          nw.riwayat.splice(0, nw.riwayat.length - 60);
      },
    },
    perbaikan: {
      key: "perbaikan",
      title: "Data Perbaikan",
      w: ["sarpras"],
      cols: ["kerusakan", "tindakan", "pelaksana", "mulai", "persen", "status"],
      sort: { k: "mulai", dir: -1 },
      filters: ["status"],
      fields: [
        ref("kerusakan", "Kerusakan yang diperbaiki", "kerusakan", { req: 1 }),
        F("tindakan", "Tindakan perbaikan", "text", { req: 1 }),
        F("pelaksana", "Pelaksana/teknisi", "text"),
        F("mulai", "Tanggal mulai", "date"),
        F("selesai", "Tanggal selesai", "date"),
        F("biaya", "Biaya (Rp, opsional)", "number", {
          min: 0,
          max: 100000000000,
        }),
        F("persen", "Progres perbaikan (%)", "number", {
          req: 1,
          min: 0,
          max: 100,
          int: 1,
        }),
        sel(
          "status",
          "Status",
          ["Direncanakan", "Dikerjakan", "Selesai", "Ditunda"],
          { req: 1, pill: 1, tone: STAT_T },
        ),
      ],
      check: (d) =>
        d.mulai && d.selesai && d.selesai < d.mulai
          ? { selesai: "Tanggal selesai tidak boleh sebelum tanggal mulai" }
          : {},
    },
    alumni: {
      key: "alumni",
      title: "Data Alumni",
      w: ["kesiswaan"],
      cols: ["nama", "angkatan", "kelas", "tujuan", "jenjang", "kota"],
      sort: { k: "nama" },
      filters: ["angkatan", "kelas", "jenjang"],
      fields: [
        F("nama", "Nama lengkap", "text", { req: 1 }),
        sel("jk", "Jenis kelamin", ["L", "P"]),
        F("angkatan", "Angkatan (tahun lulus)", "number", {
          req: 1,
          min: 1950,
          max: 2100,
          int: 1,
          raw: 1,
        }),
        F("kelas", "Kelas terakhir (contoh: 9A)", "text", { max: 30 }),
        F("nis", "NIS (opsional)", "text", {
          pattern: /^\d{3,20}$/,
          hint: "NIS berupa angka",
        }),
        F("tujuan", "Melanjutkan ke (nama sekolah/institusi)", "text"),
        sel("jenjang", "Jenis tujuan", [
          "SMA",
          "SMK",
          "MA",
          "Pondok Pesantren",
          "Bekerja",
          "Lainnya",
        ]),
        F("kota", "Kota/kabupaten tujuan", "text"),
        F("telp", "Telepon", "text", {
          pattern: /^[0-9+\-\s]{6,20}$/,
          hint: "Hanya angka, spasi, + dan -",
          sens: 1,
        }),
        F("ket", "Keterangan", "text"),
      ],
    },
    jurnal: {
      key: "jurnal",
      title: "Jurnal Harian dan Temuan",
      w: ["guru", "kurikulum"],
      cols: ["tgl", "guru", "mapel", "materi", "statusTemuan"],
      sort: { k: "tgl", dir: -1 },
      classOf: mapelKelas,
      filters: ["statusTemuan"],
      fields: [
        F("tgl", "Tanggal", "date", { req: 1 }),
        ref("guru", "Pendidik", "guru", { req: 1 }),
        ref("mapel", "Mata pelajaran (nama · kelas)", "mapel", { req: 1 }),
        F("materi", "Materi/kegiatan pembelajaran", "textarea", { req: 1 }),
        F("temuan", "Temuan permasalahan", "textarea"),
        F("tindak", "Tindak lanjut", "textarea"),
        sel(
          "statusTemuan",
          "Status temuan",
          ["Tidak ada temuan", "Terbuka", "Diproses", "Selesai"],
          {
            req: 1,
            pill: 1,
            tone: {
              Terbuka: "bad",
              Diproses: "warn",
              Selesai: "good",
              "Tidak ada temuan": "",
            },
          },
        ),
      ],
    },
    konseling: {
      key: "konseling",
      title: "Data Konseling",
      w: ["kesiswaan", "guru"],
      read: ["kesiswaan", "guru"],
      cols: ["tgl", "siswa", "jenis", "status", "konselor"],
      sort: { k: "tgl", dir: -1 },
      classOf: siswaKelas,
      filters: ["jenis", "status"],
      fields: [
        F("tgl", "Tanggal", "date", { req: 1 }),
        ref("siswa", "Siswa", "siswa", { req: 1 }),
        sel(
          "jenis",
          "Jenis layanan",
          ["Pribadi", "Belajar", "Sosial", "Karier"],
          { req: 1 },
        ),
        F("masalah", "Permasalahan", "textarea", { req: 1, sens: 1 }),
        F("tindakan", "Penanganan/tindak lanjut", "textarea", { sens: 1 }),
        sel("status", "Status", ["Dalam proses", "Selesai", "Dirujuk"], {
          req: 1,
          pill: 1,
          tone: STAT_T,
        }),
        ref("konselor", "Konselor/guru", "guru"),
      ],
    },
  };
  const REFS = [];
  Object.values(ENT).forEach((E) =>
    E.fields.forEach((f) => {
      if (f.type === "ref") REFS.push({ from: E.key, field: f.k, to: f.to });
    }),
  );
  const fieldOf = (E, k) =>
    E.fields.find((f) => f.k === k) || (E.extra && E.extra[k]);
  const canWrite = (E) =>
    !!session && (session.role === "admin" || E.w.includes(session.role));
  const canRead = (E) =>
    !!session &&
    (!E.read || session.role === "admin" || E.read.includes(session.role));

  /* ---------- Validasi ---------- */
  function validDate(v) {
    return (
      typeof v === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      !isNaN(Date.parse(v + "T00:00:00Z")) &&
      new Date(v + "T00:00:00Z").toISOString().slice(0, 10) === v
    );
  }
  function validateRec(E, d, selfId, skipChecks) {
    const err = {};
    for (const f of E.fields) {
      const v = d[f.k];
      const empty =
        v === "" || v == null || (typeof v === "number" && isNaN(v));
      if (empty) {
        if (f.req) err[f.k] = "Wajib diisi";
        continue;
      }
      if (f.type === "number") {
        if (typeof v !== "number" || !isFinite(v))
          err[f.k] = "Harus berupa angka";
        else if (f.min != null && v < f.min) err[f.k] = "Minimal " + f.min;
        else if (f.max != null && v > f.max) err[f.k] = "Maksimal " + f.max;
        else if (f.int && !Number.isInteger(v))
          err[f.k] = "Harus bilangan bulat";
      } else if (f.type === "select") {
        if (!f.opts.includes(v)) err[f.k] = "Pilihan tidak dikenal";
      } else if (f.type === "icon") {
        if (!MAPEL_ICONS[v]) err[f.k] = "Ikon tidak dikenal";
      } else if (f.type === "date") {
        if (!validDate(v)) err[f.k] = "Tanggal tidak valid";
      } else if (f.type === "ref") {
        if (typeof v !== "string" || !db.t[f.to].some((r) => r.id === v))
          err[f.k] = "Data rujukan tidak ditemukan";
      } else {
        if (typeof v !== "string") err[f.k] = "Teks tidak valid";
        else if (v.length > (f.max || (f.type === "textarea" ? 2000 : 200)))
          err[f.k] = "Terlalu panjang";
        else if (f.pattern && !f.pattern.test(v))
          err[f.k] = f.hint || "Format tidak valid";
      }
    }
    for (const u of E.unique || []) {
      const v = d[u];
      if (
        v &&
        !err[u] &&
        db.t[E.key].some(
          (r) =>
            r.id !== selfId &&
            String(r[u]).toLowerCase() === String(v).toLowerCase(),
        )
      )
        err[u] = "Sudah dipakai data lain";
    }
    if (E.check && !skipChecks) Object.assign(err, E.check(d, selfId) || {});
    return err;
  }
  function cleanRec(E, d) {
    const o = {};
    for (const f of E.fields) {
      const v = d[f.k];
      if (v !== "" && v != null && !(typeof v === "number" && isNaN(v)))
        o[f.k] = v;
    }
    return o;
  }

  /* ---------- Sesi ---------- */
  function resetIdle() {
    clearTimeout(idleTimer);
    if (session && !SHARED)
      idleTimer = setTimeout(
        () =>
          logout("Sesi berakhir karena tidak ada aktivitas selama 15 menit."),
        15 * 60 * 1000,
      );
  }
  ["pointerdown", "keydown", "touchstart"].forEach((ev) =>
    window.addEventListener(ev, resetIdle, { passive: true }),
  );
  function logout(msg) {
    if (SHARED) return;
    if (db) save();
    session = null;
    clearTimeout(idleTimer);
    document.querySelectorAll(".ov").forEach((o) => o.remove());
    render();
    if (msg) toast(msg);
  }
  /* ---------- Unduh berkas ---------- */
  let DL = null;
  (async () => {
    try {
      if (window.claude && window.claude.use)
        DL = await window.claude.use("downloads");
    } catch (e) {
      DL = null;
    }
  })();
  async function saveFile(filename, data) {
    if (filename.toLowerCase().endsWith(".pdf")) {
      let blob = null;
      if (data instanceof Blob) blob = data;
      else if (data instanceof ArrayBuffer)
        blob = new Blob([data], { type: "application/pdf" });
      else if (data instanceof Uint8Array)
        blob = new Blob([data], { type: "application/pdf" });

      if (blob) {
        if (DL) {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          let binary = "";
          const chunk = 8192;
          for (let i = 0; i < bytes.length; i += chunk)
            binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
          data = "__PDF_BASE64__:" + btoa(binary);
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          toast("Berkas " + filename + " disimpan.");
          return true;
        }
      }
    }
    if (DL) {
      try {
        await DL.save({ filename, data });
        toast("Berkas " + filename + " disimpan.");
        return true;
      } catch (e) {
        if (e && e.code === "declined") {
          toast("Unduhan dibatalkan.");
          return false;
        }
        if (
          filename.toLowerCase().endsWith(".pdf") &&
          typeof data === "string" &&
          data.startsWith("__PDF_BASE64__:")
        ) {
          const binary = atob(data.slice("__PDF_BASE64__:".length));
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++)
            bytes[i] = binary.charCodeAt(i);
          const url = URL.createObjectURL(
            new Blob([bytes], { type: "application/pdf" }),
          );
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          toast("Berkas " + filename + " disimpan.");
          return true;
        }
      }
    }
    const ta = h("textarea", {
      readonly: true,
      rows: 10,
      "aria-label": "Isi berkas",
      id: "copy-area",
      value: data,
    });
    modal(
      "Salin isi berkas",
      h(
        "div",
        { style: "display:flex;flex-direction:column;gap:10px" },
        h("p", {
          class: "small muted",
          text:
            "Peramban ini tidak dapat mengunduh langsung. Salin isi di bawah ini, lalu tempel ke berkas bernama " +
            filename +
            ".",
        }),
        ta,
        h(
          "div",
          { class: "row end" },
          h("button", {
            class: "btn primary",
            type: "button",
            text: "Salin",
            onclick: async () => {
              try {
                await navigator.clipboard.writeText(data);
                toast("Disalin.");
              } catch (e) {
                ta.select();
                toast("Tekan Ctrl+C untuk menyalin.");
              }
            },
          }),
        ),
      ),
      { wide: true },
    );
    return false;
  }

  /* ---------- CSV ---------- */
  function csvCell(v) {
    if (v == null) v = "";
    v = String(v);
    if (/^[=+\-@\t\r]/.test(v) && isNaN(Number(v))) v = "'" + v;
    if (/[",\n\r]/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
    return v;
  }
  function toCSV(headers, rows) {
    return (
      "﻿" +
      [headers]
        .concat(rows)
        .map((r) => r.map(csvCell).join(","))
        .join("\r\n")
    );
  }
  function parseCSV(text) {
    text = text.replace(/^﻿/, "");
    const first = text.split(/\r?\n/)[0] || "";
    const delim = first.split(";").length > first.split(",").length ? ";" : ",";
    const rows = [];
    let row = [],
      cur = "",
      q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            cur += '"';
            i++;
          } else q = false;
        } else cur += c;
      } else if (c === '"') q = true;
      else if (c === delim) {
        row.push(cur);
        cur = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur);
        cur = "";
        rows.push(row);
        row = [];
      } else cur += c;
    }
    if (cur !== "" || row.length) {
      row.push(cur);
      rows.push(row);
    }
    return rows.filter((r) => r.some((x) => x.trim() !== ""));
  }
  function readTextFile(file, max) {
    return new Promise((res, rej) => {
      if (file.size > max)
        return rej(
          new Error(
            "Berkas terlalu besar (maksimal " +
              Math.round(max / 1048576) +
              " MB).",
          ),
        );
      const rd = new FileReader();
      rd.onload = () => res(String(rd.result));
      rd.onerror = () => rej(new Error("Berkas tidak dapat dibaca."));
      rd.readAsText(file);
    });
  }
  function cellText(E, f, r) {
    if (f.get) {
      const v = f.get(r);
      return v == null ? "" : Math.round(v * 10) / 10;
    }
    const v = r[f.k];
    if (v === "" || v == null) return "";
    if (f.type === "ref") return refLabel(f.to, v) || "";
    if (f.type === "icon") return MAPEL_ICONS[v] || v;
    return v;
  }

  function makeTablePdf(title, headers, rows) {
    if (!window.jspdf || !window.jspdf.jsPDF)
      throw new Error("Pustaka PDF belum berhasil dimuat.");
    const { jsPDF } = window.jspdf;
    const orientation = headers.length > 6 ? "landscape" : "portrait";
    const doc = new jsPDF({ orientation, unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 36;
    const usable = pageWidth - margin * 2;
    const colWidth = usable / headers.length;
    let y = margin;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    const titleLines = doc.splitTextToSize(String(title), usable);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 17 + 12;

    const drawRow = (values, header) => {
      doc.setFont("helvetica", header ? "bold" : "normal");
      doc.setFontSize(header ? 8 : 7.5);
      const wrapped = values.map((v, i) =>
        doc.splitTextToSize(String(v == null ? "" : v), colWidth - 8),
      );
      const lineCount = Math.max(...wrapped.map((a) => a.length), 1);
      const rowHeight = Math.max(24, lineCount * 9 + 10);
      if (y + rowHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      if (header) doc.setFillColor(223, 240, 234);
      else if (drawRow.alt) doc.setFillColor(247, 249, 246);
      else doc.setFillColor(255, 255, 255);
      drawRow.alt = !drawRow.alt;
      doc.rect(margin, y, usable, rowHeight, "F");
      values.forEach((v, i) => {
        const x = margin + i * colWidth;
        doc.setDrawColor(219, 226, 220);
        doc.rect(x, y, colWidth, rowHeight);
        doc.text(wrapped[i], x + 4, y + 12);
      });
      y += rowHeight;
    };
    drawRow.alt = false;
    drawRow(headers, true);
    rows.forEach((row) => drawRow(row, false));
    doc.setProperties({ title: String(title), creator: "SMP IT Al Huda" });
    return doc.output("arraybuffer");
  }

  /* ---------- Ekspor generik ---------- */
  function exportDialog(E, filtered, all) {
    const hasSens = E.fields.some((f) => f.sens);
    const fmtSel = h(
      "select",
      { id: "ex-fmt" },
      h("option", {
        value: "csv",
        text: "CSV (dibuka di Excel dan Google Sheets)",
      }),
      h("option", { value: "pdf", text: "PDF (dokumen siap cetak)" }),
      h("option", { value: "json", text: "JSON (cadangan data)" }),
    );
    const scopeSel = h(
      "select",
      { id: "ex-scope" },
      h("option", {
        value: "filtered",
        text: "Hasil yang sedang tampil (" + filtered.length + " baris)",
      }),
      h("option", {
        value: "all",
        text: "Semua data (" + all.length + " baris)",
      }),
    );
    const mask = h("input", { type: "checkbox", id: "ex-mask", checked: true });
    const m = modal(
      "Ekspor " + E.title,
      h(
        "div",
        { style: "display:flex;flex-direction:column;gap:12px" },
        h("label", { class: "fld" }, h("span", { text: "Format" }), fmtSel),
        h("label", { class: "fld" }, h("span", { text: "Cakupan" }), scopeSel),
        hasSens
          ? h(
              "label",
              { class: "row" },
              mask,
              h("span", { text: "Samarkan kolom pribadi" }),
            )
          : null,
        hasSens
          ? h("div", {
              class: "note warn",
              text: "Tabel ini memuat data pribadi. Simpan berkas hasil unduhan di tempat yang aman dan jangan dibagikan sembarangan.",
            })
          : null,
        h(
          "div",
          { class: "row end" },
          h("button", {
            class: "btn primary",
            type: "button",
            text: "Unduh",
            onclick: async () => {
              const rows = scopeSel.value === "all" ? all : filtered;
              const masked = hasSens && mask.checked;
              if (!rows.length) {
                toast("Tidak ada baris untuk diekspor.");
                return;
              }
              let name, data;
              if (fmtSel.value === "csv") {
                name = "data-" + E.key + "-" + today() + ".csv";
                data = toCSV(
                  E.fields.map((f) => f.label),
                  rows.map((r) =>
                    E.fields.map((f) =>
                      masked && f.sens && r[f.k] ? "***" : cellText(E, f, r),
                    ),
                  ),
                );
              } else if (fmtSel.value === "pdf") {
                name = "data-" + E.key + "-" + today() + ".pdf";
                const headers = E.fields.map((f) => f.label);
                const pdfRows = rows.map((r) =>
                  E.fields.map((f) =>
                    masked && f.sens && r[f.k] ? "***" : cellText(E, f, r),
                  ),
                );
                try {
                  data = makeTablePdf("Ekspor " + E.title, headers, pdfRows);
                } catch (e) {
                  toast(e.message || "PDF tidak dapat dibuat.");
                  return;
                }
              } else {
                name = "data-" + E.key + "-" + today() + ".json";
                data = JSON.stringify(
                  rows.map((r) => {
                    const o = Object.assign({}, r);
                    delete o._c;
                    if (masked)
                      E.fields.forEach((f) => {
                        if (f.sens && o[f.k]) o[f.k] = "***";
                      });
                    return o;
                  }),
                  null,
                  2,
                );
              }
              logAct(
                "ekspor",
                E.key +
                  " · " +
                  rows.length +
                  " baris" +
                  (masked ? " · disamarkan" : ""),
              );
              save();
              const ok = await saveFile(name, data);
              if (ok) m.close();
            },
          }),
        ),
      ),
    );
  }
  async function exportTable(title, filename, headers, rows) {
    if (!rows.length) {
      toast("Tidak ada data untuk diekspor.");
      return;
    }
    const fmtSel = h(
      "select",
      { id: "table-ex-fmt" },
      h("option", {
        value: "csv",
        text: "CSV (dibuka di Excel dan Google Sheets)",
      }),
      h("option", { value: "pdf", text: "PDF (dokumen siap cetak)" }),
    );
    const m = modal(
      "Ekspor " + title,
      h(
        "div",
        { style: "display:flex;flex-direction:column;gap:12px" },
        h("label", { class: "fld" }, h("span", { text: "Format" }), fmtSel),
        h(
          "div",
          { class: "row end" },
          h("button", {
            class: "btn primary",
            type: "button",
            text: "Unduh",
            onclick: async () => {
              logAct("ekspor", title + " · " + rows.length + " baris");
              save();
              const base = filename + "-" + today();
              if (fmtSel.value === "pdf") {
                try {
                  const pdf = makeTablePdf(title, headers, rows);
                  await saveFile(base + ".pdf", pdf);
                } catch (e) {
                  toast(e.message || "PDF tidak dapat dibuat.");
                  return;
                }
              } else {
                await saveFile(base + ".csv", toCSV(headers, rows));
              }
              m.close();
            },
          }),
        ),
      ),
    );
  }

  /* ---------- Impor generik ---------- */
  function resolveRef(to, t) {
    const rows = db.t[to];
    const byId = rows.find((r) => r.id === t);
    if (byId) return byId.id;
    const tl = t.toLowerCase();
    let m = rows.filter((r) => LBL[to](r).toLowerCase() === tl);
    if (m.length !== 1 && to === "siswa") m = rows.filter((r) => r.nis === t);
    if (m.length !== 1)
      m = rows.filter(
        (r) => String(r.nama || r.kode || "").toLowerCase() === tl,
      );
    return m.length === 1 ? m[0].id : null;
  }
  function convertRow(E, get) {
    const d = {};
    for (const f of E.fields) {
      let v = get(f);
      if (v == null) {
        d[f.k] = "";
        continue;
      }
      if (typeof v === "string") {
        v = v.trim();
        if (/^'[=+\-@]/.test(v)) v = v.slice(1);
      }
      if (v === "") {
        d[f.k] = "";
        continue;
      }
      if (f.type === "number")
        d[f.k] =
          typeof v === "number" ? v : Number(String(v).replace(",", "."));
      else if (f.type === "select") {
        const m = f.opts.find(
          (o) => o.toLowerCase() === String(v).toLowerCase(),
        );
        d[f.k] = m !== undefined ? m : String(v);
      } else if (f.type === "icon") {
        const k = Object.keys(MAPEL_ICONS).find(
          (x) =>
            x === String(v).toLowerCase() ||
            MAPEL_ICONS[x].toLowerCase() === String(v).toLowerCase(),
        );
        d[f.k] = k || String(v);
      } else if (f.type === "date") {
        const m = String(v).match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
        d[f.k] = m ? m[3] + "-" + pad2(m[2]) + "-" + pad2(m[1]) : String(v);
      } else if (f.type === "ref")
        d[f.k] = resolveRef(f.to, String(v)) || String(v);
      else d[f.k] = String(v);
    }
    return d;
  }
  function parseImport(E, text, fileName) {
    const cands = [];
    if (/\.json$/i.test(fileName)) {
      const j = JSON.parse(text);
      if (!Array.isArray(j))
        throw new Error("Isi JSON harus berupa daftar data.");
      j.forEach((o) => {
        if (o && typeof o === "object")
          cands.push(
            convertRow(E, (f) => (o[f.k] !== undefined ? o[f.k] : o[f.label])),
          );
      });
    } else {
      const rows = parseCSV(text);
      if (rows.length < 2)
        throw new Error(
          "Berkas harus memuat baris judul dan minimal satu baris data.",
        );
      const head = rows[0].map((x) => x.trim().toLowerCase());
      const idx = {};
      E.fields.forEach((f) => {
        let i = head.indexOf(f.label.toLowerCase());
        if (i < 0) i = head.indexOf(f.k.toLowerCase());
        idx[f.k] = i;
      });
      const missing = E.fields
        .filter((f) => f.req && idx[f.k] < 0)
        .map((f) => f.label);
      if (missing.length)
        throw new Error(
          "Kolom wajib tidak ditemukan: " +
            missing.join(", ") +
            ". Gunakan berkas hasil ekspor sebagai contoh format.",
        );
      rows
        .slice(1)
        .forEach((r) =>
          cands.push(convertRow(E, (f) => (idx[f.k] >= 0 ? r[idx[f.k]] : ""))),
        );
    }
    return cands;
  }
  function dryRun(E, cands, replace) {
    const snap = db.t[E.key];
    db.t[E.key] = replace ? [] : snap.slice();
    const ok = [],
      bad = [];
    try {
      cands.forEach((d, i) => {
        const exIdx = E.upsert
          ? db.t[E.key].findIndex((r) => E.upsert(r, d))
          : -1;
        const ex = exIdx >= 0 ? db.t[E.key][exIdx] : null;
        const err = validateRec(E, d, ex ? ex.id : null);
        if (Object.keys(err).length) {
          bad.push({
            n: i + 2,
            msg: Object.keys(err)
              .map((k) => (fieldOf(E, k) || { label: k }).label + ": " + err[k])
              .join("; "),
          });
          return;
        }
        if (ex) {
          const nr = Object.assign({}, ex);
          E.fields.forEach((f) => {
            delete nr[f.k];
          });
          Object.assign(nr, cleanRec(E, d));
          if (E.hook) E.hook(ex, nr);
          db.t[E.key][exIdx] = nr;
          ok.push(nr);
        } else {
          const nr = Object.assign({ id: uid() }, cleanRec(E, d));
          if (E.hook) E.hook(null, nr);
          db.t[E.key].push(nr);
          ok.push(nr);
        }
      });
    } finally {
      var result = db.t[E.key];
      db.t[E.key] = snap;
    }
    return { ok, bad, result };
  }
  function refCount(key) {
    let n = 0;
    REFS.filter((r) => r.to === key).forEach((r) => {
      n += db.t[r.from].filter((x) => x[r.field]).length;
    });
    return n;
  }
  function importDialog(E, onDone, presetNote) {
    let cands = null,
      fileName = "",
      last = null;
    const file = h("input", {
      type: "file",
      id: "imp-file",
      accept: ".csv,.json,text/csv,application/json",
    });
    const modeSel = h(
      "select",
      { id: "imp-mode" },
      h("option", {
        value: "add",
        text:
          "Tambahkan ke data yang sudah ada" +
          (E.upsert ? " (data yang sama diperbarui)" : ""),
      }),
      h("option", { value: "replace", text: "Ganti seluruh data tabel ini" }),
    );
    const result = h("div", {
      style: "display:flex;flex-direction:column;gap:8px",
    });
    const go = h("button", {
      class: "btn primary",
      type: "button",
      text: "Impor",
      disabled: true,
    });
    const note = (t, c) => {
      result.textContent = "";
      result.append(h("div", { class: "note" + (c ? " " + c : ""), text: t }));
    };
    function refresh() {
      result.textContent = "";
      go.disabled = true;
      last = null;
      if (!cands) return;
      const replace = modeSel.value === "replace";
      if (replace && refCount(E.key) > 0) {
        note(
          'Data tabel ini dipakai oleh tabel lain, sehingga tidak bisa diganti seluruhnya. Pilih "Tambahkan".',
          "bad",
        );
        return;
      }
      last = dryRun(E, cands, replace);
      result.append(
        h("div", {
          class: "note",
          text:
            last.ok.length +
            " baris valid, " +
            last.bad.length +
            " baris ditolak.",
        }),
      );
      if (last.bad.length)
        result.append(
          h("pre", {
            class: "out",
            text:
              last.bad
                .slice(0, 8)
                .map((b) => "Baris " + b.n + ": " + b.msg)
                .join("\n") +
              (last.bad.length > 8
                ? "\n… dan " + (last.bad.length - 8) + " lainnya"
                : ""),
          }),
        );
      go.disabled = last.ok.length === 0;
    }
    file.addEventListener("change", async () => {
      const f = file.files && file.files[0];
      cands = null;
      if (!f) {
        refresh();
        return;
      }
      try {
        fileName = f.name;
        const txt = await readTextFile(f, 5 * 1048576);
        cands = parseImport(E, txt, fileName);
        if (cands.length > 5000)
          throw new Error("Maksimal 5.000 baris per impor.");
        refresh();
      } catch (e) {
        cands = null;
        note(e.message || "Berkas tidak dapat dibaca.", "bad");
      }
    });
    modeSel.addEventListener("change", refresh);
    go.addEventListener("click", async () => {
      if (!last) return;
      const replace = modeSel.value === "replace";
      if (
        replace &&
        !(await confirmBox(
          "Seluruh data " +
            E.title +
            " yang ada sekarang akan diganti dengan " +
            last.ok.length +
            " baris dari berkas. Lanjutkan?",
          "Ganti data",
          true,
        ))
      )
        return;
      db.t[E.key] = last.result;
      logAct(
        "impor",
        E.key +
          " · " +
          last.ok.length +
          " baris" +
          (replace ? " · mengganti" : ""),
      );
      save();
      m.close();
      toast(last.ok.length + " baris berhasil diimpor.");
      onDone();
    });
    const m = modal(
      "Impor " + E.title,
      h(
        "div",
        { style: "display:flex;flex-direction:column;gap:12px" },
        h("div", {
          class: "note",
          text:
            presetNote ||
            "Pilih berkas CSV atau JSON. Gunakan berkas hasil ekspor sebagai contoh format. Kolom rujukan (misalnya kelas atau siswa) diisi dengan nama yang sudah ada di aplikasi.",
        }),
        h("label", { class: "fld" }, h("span", { text: "Berkas" }), file),
        h(
          "label",
          { class: "fld" },
          h("span", { text: "Cara impor" }),
          modeSel,
        ),
        result,
        h("div", { class: "row end" }, go),
      ),
      { wide: true },
    );
  }
  function dataButtons(E, getFiltered) {
    return [
      h("button", {
        class: "btn",
        type: "button",
        text: "Ekspor",
        onclick: () =>
          exportDialog(
            E,
            getFiltered ? getFiltered() : db.t[E.key].slice(),
            db.t[E.key].slice(),
          ),
      }),
      canWrite(E)
        ? h("button", {
            class: "btn",
            type: "button",
            text: "Impor",
            onclick: () => importDialog(E, render),
          })
        : null,
    ];
  }
  /* ---------- Status tampilan (di memori) ---------- */
  const UI = {
    tab: {},
    st: {},
    kelas: {},
    cal: null,
    mapelOpen: "",
    mapelKelas: "",
    sem: "Ganjil",
    tr: {},
    abs: { kode: "H" },
    prog: "open",
    ik: "",
    sebaran: "",
    logged: {},
  };
  function chips(items, selId, onPick) {
    return h(
      "div",
      { class: "chips", role: "group" },
      items.map((i) =>
        h("button", {
          type: "button",
          class: "chip",
          "aria-pressed": String(i.id === selId),
          text: i.label,
          onclick: () => onPick(i.id),
        }),
      ),
    );
  }
  function bars(items, tone) {
    const max = Math.max(1, ...items.map((i) => i.value));
    const box = h("div", { class: "bars" });
    if (!items.length)
      return h("div", { class: "empty", text: "Belum ada data" });
    items.forEach((i) => {
      const fill = h("div", { class: "bar-fill " + (i.tone || tone || "") });
      fill.style.width = (i.value / max) * 100 + "%";
      box.append(
        h(
          "div",
          { class: "bar-row" },
          h("span", { class: "bar-label", title: i.label, text: i.label }),
          h("div", { class: "bar-track" }, fill),
          h("span", { class: "bar-val", text: fmtNum(i.value) }),
        ),
      );
    });
    return box;
  }
  function featureShell(id, title, desc, tabs) {
    const cur = tabs.some((t) => t.id === UI.tab[id]) ? UI.tab[id] : tabs[0].id;
    const tabbar =
      tabs.length > 1
        ? h(
            "div",
            { class: "tabs", role: "tablist" },
            tabs.map((t) =>
              h("button", {
                type: "button",
                role: "tab",
                "aria-selected": String(t.id === cur),
                text: t.label,
                onclick: () => {
                  UI.tab[id] = t.id;
                  UI.mapelOpen = "";
                  render();
                },
              }),
            ),
          )
        : null;
    const body = tabs.find((t) => t.id === cur).render();
    return h(
      "div",
      { class: "wrap" },
      h(
        "div",
        { class: "page-h" },
        h(
          "div",
          {},
          h("a", { class: "back", href: "#beranda", text: "← Beranda" }),
          h("h1", { text: title }),
          h("p", { text: desc }),
        ),
      ),
      tabbar,
      body,
    );
  }

  /* ---------- Formulir tambah/ubah ---------- */
  function openForm(E, rec, onSaved, preset) {
    const data = rec ? Object.assign({}, rec) : Object.assign({}, preset || {});
    const inputs = {},
      errs = {};
    const grid = h("div", { class: "form-grid" });
    E.fields.forEach((f) => {
      const val = data[f.k] == null ? "" : data[f.k];
      const er = h("small", { class: "err" });
      errs[f.k] = er;
      let inp;
      if (f.type === "icon") {
        const hid = h("input", { type: "hidden", id: "f-" + f.k });
        hid.value = MAPEL_ICONS[val] ? val : "buku";
        inputs[f.k] = hid;
        const pick = h("div", {
          class: "icon-pick",
          role: "group",
          "aria-label": f.label,
        });
        Object.keys(MAPEL_ICONS).forEach((k) => {
          const b = h(
            "button",
            {
              type: "button",
              class: "icon-opt",
              title: MAPEL_ICONS[k],
              "aria-label": MAPEL_ICONS[k],
              "aria-pressed": String(hid.value === k),
              onclick: () => {
                hid.value = k;
                pick
                  .querySelectorAll("button")
                  .forEach((x) =>
                    x.setAttribute("aria-pressed", String(x === b)),
                  );
              },
            },
            icon(k),
          );
          pick.append(b);
        });
        grid.append(
          h(
            "div",
            { class: "fld full" },
            h("span", { text: f.label }),
            hid,
            pick,
            er,
          ),
        );
        return;
      }
      if (f.type === "select")
        inp = h(
          "select",
          { id: "f-" + f.k },
          h("option", { value: "", text: "— pilih —" }),
          f.opts.map((o) => h("option", { value: o, text: o })),
        );
      else if (f.type === "ref") {
        const rows = db.t[f.to]
          .filter(
            (r) => f.to !== "siswa" || r.status === "Aktif" || r.id === val,
          )
          .sort((a, b) =>
            LBL[f.to](a).localeCompare(LBL[f.to](b), "id", { numeric: true }),
          );
        inp = h(
          "select",
          { id: "f-" + f.k },
          h("option", { value: "", text: "— pilih —" }),
          rows.map((r) => h("option", { value: r.id, text: LBL[f.to](r) })),
        );
      } else if (f.type === "textarea") inp = h("textarea", { id: "f-" + f.k });
      else if (f.type === "number")
        inp = h("input", {
          id: "f-" + f.k,
          type: "number",
          step: f.int ? "1" : "any",
          inputmode: "decimal",
        });
      else if (f.type === "date")
        inp = h("input", { id: "f-" + f.k, type: "date" });
      else
        inp = h("input", { id: "f-" + f.k, type: "text", autocomplete: "off" });
      inp.value = val;
      inputs[f.k] = inp;
      grid.append(
        h(
          "label",
          { class: "fld" + (f.type === "textarea" ? " full" : "") },
          h("span", { text: f.label + (f.req ? " *" : "") }),
          inp,
          er,
        ),
      );
    });
    const msg = h("div", { class: "note bad", hidden: true });
    const form = h(
      "form",
      { novalidate: true },
      grid,
      msg,
      h(
        "div",
        { class: "row end", style: "margin-top:14px" },
        h("button", {
          class: "btn",
          type: "button",
          text: "Batal",
          onclick: () => m.close(),
        }),
        h("button", {
          class: "btn primary",
          type: "submit",
          text: rec ? "Simpan perubahan" : "Simpan",
        }),
      ),
    );
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const d = {};
      E.fields.forEach((f) => {
        const el = inputs[f.k];
        let v = el.value;
        if (f.type === "number") v = v === "" ? "" : Number(v);
        else if (typeof v === "string") v = v.trim();
        d[f.k] = v;
      });
      const err = validateRec(E, d, rec ? rec.id : null);
      E.fields.forEach((f) => {
        errs[f.k].textContent = err[f.k] || "";
        inputs[f.k].classList.toggle("bad", !!err[f.k]);
      });
      const keys = Object.keys(err);
      msg.hidden = keys.length === 0;
      if (keys.length) {
        msg.textContent = "Periksa " + keys.length + " isian yang ditandai.";
        const el = inputs[keys[0]];
        if (el && el.type !== "hidden") el.focus();
        return;
      }
      const nr = rec ? Object.assign({}, rec) : { id: uid() };
      E.fields.forEach((f) => {
        delete nr[f.k];
      });
      Object.assign(nr, cleanRec(E, d));
      if (E.hook) E.hook(rec, nr);
      const nm = LBL[E.key] ? LBL[E.key](nr) : nr.nama || nr.judul || nr.id;
      if (rec) {
        const i = db.t[E.key].findIndex((r) => r.id === rec.id);
        db.t[E.key][i] = nr;
        logAct("ubah", E.key + " · " + nm);
      } else {
        db.t[E.key].push(nr);
        logAct("tambah", E.key + " · " + nm);
      }
      save();
      m.close();
      toast("Data tersimpan.");
      onSaved();
    });
    const m = modal((rec ? "Ubah " : "Tambah ") + E.title, form);
    return m;
  }
  function showDetail(E, r, extra) {
    const dl = h("dl", { class: "dl" });
    E.fields.forEach((f) => {
      const v = cellText(E, f, r);
      if (v === "" || v == null) return;
      dl.append(
        h("dt", { text: f.label.replace(/\s*\(.*\)/, "") }),
        h("dd", { text: f.type === "date" ? fmtDate(v) : String(v) }),
      );
    });
    modal(
      E.title,
      h(
        "div",
        { style: "display:flex;flex-direction:column;gap:14px" },
        dl,
        extra || null,
      ),
      { wide: true },
    );
  }
  function usedBy(key, id) {
    const parts = [];
    REFS.filter((r) => r.to === key).forEach((r) => {
      const n = db.t[r.from].filter((x) => x[r.field] === id).length;
      if (n) parts.push(ENT[r.from].title + " (" + n + ")");
    });
    return parts;
  }
  async function deleteRec(E, r) {
    const used = usedBy(E.key, r.id);
    if (used.length) {
      modal(
        "Data tidak bisa dihapus",
        h("p", {
          text:
            "Data ini masih dipakai oleh: " +
            used.join(", ") +
            ". Hapus atau ubah data tersebut lebih dulu.",
        }),
      );
      return false;
    }
    if (
      await confirmBox(
        "Hapus data ini? Tindakan ini tidak bisa dibatalkan.",
        "Hapus",
        true,
      )
    ) {
      db.t[E.key] = db.t[E.key].filter((x) => x.id !== r.id);
      logAct(
        "hapus",
        E.key +
          " · " +
          (LBL[E.key] ? LBL[E.key](r) : r.nama || r.judul || r.id),
      );
      save();
      toast("Data dihapus.");
      return true;
    }
    return false;
  }

  /* ---------- Tabel generik dengan pencarian, penyaring, dan pilihan kelas ---------- */
  function sortVal(E, r, k) {
    const f = fieldOf(E, k);
    if (f && f.type === "ref")
      return (refLabel(f.to, r[k]) || "").toLowerCase();
    const v = r[k];
    return typeof v === "string" ? v.toLowerCase() : v == null ? "" : v;
  }
  function cellNode(E, f, r) {
    if (f.get) {
      const v = f.get(r);
      return v == null ? "—" : f1(v);
    }
    const v = r[f.k];
    if (v === "" || v == null) return "—";
    if (f.type === "ref") return refLabel(f.to, v) || "(terhapus)";
    if (f.type === "date") return fmtDate(v);
    if (f.type === "number") return f.raw ? String(v) : fmtNum(v);
    if (f.type === "icon")
      return h(
        "span",
        { style: "display:inline-flex;align-items:center;gap:6px" },
        icon(v),
        MAPEL_ICONS[v] || v,
      );
    if (f.pill)
      return h("span", {
        class: "pill " + ((f.tone || STAT_T)[v] || ""),
        text: v,
      });
    const s = String(v);
    return s.length > 80
      ? h("span", { title: s, text: s.slice(0, 80) + "…" })
      : s;
  }
  function filterOptions(E, f) {
    if (f.type === "select") return f.opts.map((o) => ({ v: o, l: o }));
    if (f.type === "ref")
      return db.t[f.to]
        .map((r) => ({ v: r.id, l: LBL[f.to](r) }))
        .sort((a, b) => a.l.localeCompare(b.l, "id"));
    return [
      ...new Set(
        db.t[E.key].map((r) => r[f.k]).filter((x) => x != null && x !== ""),
      ),
    ]
      .sort((a, b) =>
        String(a).localeCompare(String(b), "id", { numeric: true }),
      )
      .map((v) => ({ v: String(v), l: String(v) }));
  }
  function noAccess(E) {
    return emptyCard(
      "Akses terbatas",
      "Data ini bersifat rahasia dan hanya dapat dibuka oleh " +
        ["admin"]
          .concat(E.read)
          .map((r) => ROLES[r])
          .join(", ") +
        ".",
    );
  }
  function viewEntity(key, opts) {
    opts = opts || {};
    const E = ENT[key];
    const w = canWrite(E);
    if (!canRead(E)) return noAccess(E);
    const st = UI.st[key] || (UI.st[key] = { q: "", f: {}, limit: 50 });
    const kl = sortedKelas();
    let selK = "";
    if (E.classOf) {
      selK = UI.kelas[key] || "";
      if (selK && !kl.some((k) => k.id === selK)) selK = "";
    }
    const kf = fieldOf(E, "kelas");
    const preset = selK && kf && kf.type === "ref" ? { kelas: selK } : null;
    const rowsNow = () => {
      let rows = db.t[key].slice();
      if (selK) rows = rows.filter((r) => E.classOf(r) === selK);
      (E.filters || []).forEach((fk) => {
        if (st.f[fk]) rows = rows.filter((r) => String(r[fk]) === st.f[fk]);
      });
      const q = st.q.trim().toLowerCase();
      if (q)
        rows = rows.filter((r) =>
          E.fields.some((f) =>
            String(cellText(E, f, r))
              .toLowerCase()
              .includes(q),
          ),
        );
      const s = E.sort || { k: E.cols[0] };
      const dir = s.dir || 1;
      rows.sort((a, b) => {
        const x = sortVal(E, a, s.k),
          y = sortVal(E, b, s.k);
        return (
          (x < y ? -1 : x > y ? 1 : 0) * dir || String(a.id).localeCompare(b.id)
        );
      });
      return rows;
    };
    const tbody = h("tbody"),
      more = h("div", { class: "row end" }),
      count = h("span", { class: "small muted" });
    const head = h(
      "tr",
      {},
      E.cols.map((k) => {
        const f = fieldOf(E, k);
        return h("th", {
          class: f.type === "number" ? "num" : "",
          text: f.label.replace(/\s*\(.*\)/, ""),
        });
      }),
      h("th", { text: "" }),
    );
    function draw() {
      const rows = rowsNow();
      tbody.textContent = "";
      more.textContent = "";
      if (!rows.length)
        tbody.append(
          h(
            "tr",
            {},
            h(
              "td",
              { colspan: E.cols.length + 1 },
              h(
                "div",
                { class: "empty" },
                h("b", {
                  text: db.t[key].length
                    ? "Tidak ada data yang cocok"
                    : "Belum ada data",
                }),
                h("span", {
                  text: db.t[key].length
                    ? "Ubah kata kunci, kelas, atau penyaring."
                    : w
                      ? 'Klik "Tambah" atau impor dari berkas CSV.'
                      : "Bidang yang berwenang belum mengisi data ini.",
                }),
              ),
            ),
          ),
        );
      rows.slice(0, st.limit).forEach((r) => {
        const tr = h(
          "tr",
          {},
          E.cols.map((k, i) => {
            const f = fieldOf(E, k);
            const td = h(
              "td",
              { class: f.type === "number" ? "num" : "" },
              cellNode(E, f, r),
            );
            if (i === 0 && r._c)
              td.append(h("span", { class: "pill ex", text: "contoh" }));
            return td;
          }),
        );
        const acts = h(
          "td",
          { class: "act" },
          h("button", {
            class: "btn sm",
            type: "button",
            text: "Lihat",
            onclick: () => showDetail(E, r),
          }),
        );
        if (w)
          acts.append(
            " ",
            h("button", {
              class: "btn sm",
              type: "button",
              text: "Ubah",
              onclick: () => openForm(E, r, render),
            }),
            " ",
            h("button", {
              class: "btn sm",
              type: "button",
              text: "Hapus",
              onclick: async () => {
                if (await deleteRec(E, r)) render();
              },
            }),
          );
        tr.append(acts);
        tbody.append(tr);
      });
      if (rows.length > st.limit)
        more.append(
          h("button", {
            class: "btn",
            type: "button",
            text: "Tampilkan lebih banyak",
            onclick: () => {
              st.limit += 50;
              draw();
            },
          }),
        );
      count.textContent = rows.length + " dari " + db.t[key].length + " data";
    }
    const search = h("input", {
      class: "search",
      type: "search",
      placeholder: "Cari…",
      "aria-label": "Cari di " + E.title,
      value: st.q,
    });
    search.addEventListener("input", () => {
      st.q = search.value;
      st.limit = 50;
      draw();
    });
    const filterSels = (E.filters || []).map((fk) => {
      const f = fieldOf(E, fk);
      const s = h("select", { "aria-label": "Saring " + f.label });
      s.append(
        h("option", {
          value: "",
          text: "Semua " + f.label.replace(/\s*\(.*\)/, "").toLowerCase(),
        }),
      );
      filterOptions(E, f).forEach((o) =>
        s.append(h("option", { value: o.v, text: o.l })),
      );
      s.value = st.f[fk] || "";
      if (s.value !== (st.f[fk] || "")) {
        st.f[fk] = "";
      }
      s.addEventListener("change", () => {
        st.f[fk] = s.value;
        st.limit = 50;
        draw();
      });
      return s;
    });
    draw();
    const root = h("div", { class: "stack" });
    if (opts.title !== false)
      root.append(
        h(
          "div",
          { class: "row", style: "justify-content:space-between" },
          h("h2", { text: opts.heading || E.title }),
          h(
            "div",
            { class: "row" },
            opts.extra || null,
            dataButtons(E, rowsNow),
            w
              ? h("button", {
                  class: "btn primary",
                  type: "button",
                  text: "Tambah",
                  onclick: () => openForm(E, null, render, preset),
                })
              : null,
          ),
        ),
      );
    if (!w)
      root.append(
        h("div", {
          class: "note warn",
          text:
            "Anda hanya dapat melihat data ini. Data diisi oleh " +
            E.w.map((r) => ROLES[r]).join(", ") +
            " dan Administrator.",
        }),
      );
    if (E.classOf)
      root.append(
        chips(
          [{ id: "", label: "Semua kelas" }].concat(
            kl.map((k) => ({
              id: k.id,
              label:
                k.nama +
                " (" +
                db.t[key].filter((r) => E.classOf(r) === k.id).length +
                ")",
            })),
          ),
          selK,
          (id) => {
            UI.kelas[key] = id;
            render();
          },
        ),
      );
    root.append(
      h(
        "div",
        { class: "card" },
        h(
          "div",
          { class: "tools", style: "margin-bottom:12px" },
          search,
          filterSels,
          count,
        ),
        h("div", { class: "tbl" }, h("table", {}, h("thead", {}, head), tbody)),
        more,
      ),
    );
    return root;
  }
  /* ================= BERANDA ================= */
  const FEATURES = [
    {
      id: "program",
      title: "Program Sekolah",
      tone: "t",
      info: () => {
        const ym = today().slice(0, 7);
        const n = db.t.kegiatan.filter(
          (e) =>
            e.mulai.slice(0, 7) === ym ||
            (e.selesai || e.mulai).slice(0, 7) === ym,
        ).length;
        return n + " kegiatan bulan ini";
      },
    },
    {
      id: "kurikulum",
      title: "Kurikulum",
      tone: "b",
      info: () =>
        db.t.mapel.length + " mata pelajaran · " + db.t.kelas.length + " kelas",
    },
    {
      id: "kesiswaan",
      title: "Kesiswaan",
      tone: "r",
      info: () =>
        db.t.pelanggaran.length +
        " pelanggaran · " +
        db.t.prestasi.length +
        " prestasi",
    },
    {
      id: "absensi",
      title: "Absensi",
      tone: "g",
      info: () => {
        const t = today();
        const n = db.t.absensi.filter((a) => a.tgl === t).length;
        return n ? n + " siswa tercatat hari ini" : "Belum diisi hari ini";
      },
    },
    {
      id: "sarpras",
      title: "Sarana Prasarana",
      tone: "a",
      info: () =>
        db.t.kerusakan.filter((k) => k.status !== "Selesai").length +
        " kerusakan belum selesai",
    },
    {
      id: "pendidik",
      title: "Pendidik",
      tone: "v",
      info: () => db.t.guru.length + " pendidik",
    },
    {
      id: "siswa",
      title: "Siswa",
      tone: "t",
      info: () =>
        db.t.siswa.filter((s) => s.status === "Aktif").length + " siswa aktif",
    },
    {
      id: "alumni",
      title: "Alumni",
      tone: "b",
      info: () => db.t.alumni.length + " alumni",
    },
    {
      id: "evaluasi",
      title: "Evaluasi",
      tone: "r",
      info: () =>
        db.t.jurnal.filter((j) => j.statusTemuan === "Terbuka").length +
        " temuan terbuka",
    },
  ];
  function vBeranda() {
    const empty = TABLES.every((k) => db.t[k].length === 0);
    return h(
      "div",
      { class: "wrap" },
      h(
        "div",
        { class: "page-h" },
        h(
          "div",
          {},
          h("h1", { text: "SMP IT Al Huda" }),
          h("p", {
            text:
              "Pilih fitur di bawah ini. Hari ini " + fmtDate(today()) + ".",
          }),
        ),
      ),
      memOnly
        ? h("div", {
            class: "note bad",
            text: "Penyimpanan peramban tidak tersedia, jadi data hanya bertahan selama halaman terbuka. Unduh cadangan dari menu Pengaturan.",
          })
        : null,
      h(
        "div",
        { class: "tiles" },
        FEATURES.map((f) =>
          h(
            "a",
            {
              class: "tile tone-" + f.tone,
              href: "#" + f.id,
              "aria-label": f.title,
            },
            h("span", { class: "ico" }, icon(f.id)),
            h("b", { text: f.title }),
            h("small", { text: f.info() }),
          ),
        ),
      ),
      empty
        ? h(
            "div",
            { class: "card" },
            h(
              "div",
              { class: "empty" },
              h("b", { text: "Aplikasi masih kosong" }),
              h("p", {
                text: "Mulai dari Kurikulum (Kelas), Pendidik, dan Siswa, atau impor berkas CSV di setiap tabel.",
              }),
              session.role === "admin"
                ? h(
                    "div",
                    { style: "margin-top:12px" },
                    h("button", {
                      class: "btn primary",
                      type: "button",
                      text: "Muat data contoh",
                      onclick: () => {
                        loadSamples();
                        toast(
                          'Data contoh dimuat. Ditandai "contoh" dan bisa dihapus dari Pengaturan.',
                        );
                        render();
                      },
                    }),
                  )
                : null,
            ),
          )
        : null,
      h("div", {
        class: "note",
        text: "Data tersimpan di peramban perangkat ini saja. Gunakan Ekspor di setiap fitur atau Cadangan di Pengaturan agar data tidak hilang jika data peramban dibersihkan.",
      }),
    );
  }

  /* ================= PROGRAM SEKOLAH ================= */
  function vKalender() {
    const E = ENT.kegiatan,
      w = canWrite(E);
    const now = new Date();
    const cal =
      UI.cal || (UI.cal = { y: now.getFullYear(), m: now.getMonth() });
    const y = cal.y,
      m = cal.m;
    const lead = (new Date(y, m, 1).getDay() + 6) % 7,
      nd = new Date(y, m + 1, 0).getDate();
    const ds = (d) => y + "-" + pad2(m + 1) + "-" + pad2(d);
    const tdy = today();
    const evOn = (date) =>
      db.t.kegiatan
        .filter((e) => e.mulai <= date && (e.selesai || e.mulai) >= date)
        .sort(
          (a, b) =>
            a.mulai.localeCompare(b.mulai) ||
            String(a.judul).localeCompare(String(b.judul)),
        );
    const open = (ev) => {
      if (w) openForm(E, ev, render);
      else showDetail(E, ev);
    };
    const grid = h("div", {
      class: "cal",
      role: "grid",
      "aria-label": "Kalender " + MONTHS[m] + " " + y,
    });
    ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].forEach((d) =>
      grid.append(h("div", { class: "dow", text: d })),
    );
    for (let i = 0; i < lead; i++) grid.append(h("div", { class: "day out" }));
    for (let d = 1; d <= nd; d++) {
      const date = ds(d);
      const dow = (lead + d - 1) % 7;
      const num = h("button", {
        type: "button",
        class: "dnum" + (dow === 6 ? " sun" : ""),
        text: String(d),
        "aria-label":
          "Tanggal " + fmtDate(date) + (w ? ", tambah kegiatan" : ""),
        onclick: () => {
          if (w) openForm(E, null, render, { mulai: date });
        },
      });
      const cell = h(
        "div",
        { class: "day" + (date === tdy ? " today" : ""), role: "gridcell" },
        num,
      );
      evOn(date).forEach((ev) =>
        cell.append(
          h("button", {
            type: "button",
            class: "ev tone-" + (CAT_TONE[ev.kategori] || "v"),
            title: ev.judul + " (" + ev.kategori + ")",
            text: ev.judul,
            onclick: () => open(ev),
          }),
        ),
      );
      grid.append(cell);
    }
    const tail = (7 - ((lead + nd) % 7)) % 7;
    for (let i = 0; i < tail; i++) grid.append(h("div", { class: "day out" }));
    const first = ds(1),
      last = ds(nd);
    const list = db.t.kegiatan
      .filter((e) => e.mulai <= last && (e.selesai || e.mulai) >= first)
      .sort((a, b) => a.mulai.localeCompare(b.mulai));
    const go = (dm) => {
      let mm = m + dm,
        yy = y;
      if (mm < 0) {
        mm = 11;
        yy--;
      }
      if (mm > 11) {
        mm = 0;
        yy++;
      }
      UI.cal = { y: yy, m: mm };
      render();
    };
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h(
          "div",
          { class: "row" },
          h("button", {
            class: "btn",
            type: "button",
            "aria-label": "Bulan sebelumnya",
            text: "‹",
            onclick: () => go(-1),
          }),
          h("h2", {
            style: "min-width:150px;text-align:center",
            text: MONTHS[m] + " " + y,
          }),
          h("button", {
            class: "btn",
            type: "button",
            "aria-label": "Bulan berikutnya",
            text: "›",
            onclick: () => go(1),
          }),
          h("button", {
            class: "btn",
            type: "button",
            text: "Bulan ini",
            onclick: () => {
              UI.cal = null;
              render();
            },
          }),
        ),
        h(
          "div",
          { class: "row" },
          dataButtons(E, () => list),
          w
            ? h("button", {
                class: "btn primary",
                type: "button",
                text: "Tambah kegiatan",
                onclick: () => openForm(E, null, render, { mulai: first }),
              })
            : null,
        ),
      ),
      w
        ? h("p", {
            class: "small muted",
            text: "Ketuk angka tanggal untuk menambah kegiatan, atau ketuk kegiatan untuk mengubahnya.",
          })
        : h("div", {
            class: "note warn",
            text: "Anda hanya dapat melihat kalender ini.",
          }),
      grid,
      h(
        "div",
        { class: "legend" },
        Object.keys(CAT_TONE).map((c) =>
          h("span", { class: "tone-" + CAT_TONE[c] }, h("i"), c),
        ),
      ),
      h(
        "div",
        { class: "card" },
        h(
          "div",
          { class: "card-h" },
          h("h3", { text: "Kegiatan bulan " + MONTHS[m] }),
        ),
        list.length
          ? h(
              "div",
              { class: "tbl" },
              h(
                "table",
                {},
                h(
                  "thead",
                  {},
                  h(
                    "tr",
                    {},
                    ["Tanggal", "Kegiatan", "Kategori", "Keterangan", ""].map(
                      (x) => h("th", { text: x }),
                    ),
                  ),
                ),
                h(
                  "tbody",
                  {},
                  list.map((e) =>
                    h(
                      "tr",
                      {},
                      h("td", {
                        text:
                          fmtDate(e.mulai) +
                          (e.selesai && e.selesai !== e.mulai
                            ? " – " + fmtDate(e.selesai)
                            : ""),
                      }),
                      h("td", { text: e.judul }),
                      h(
                        "td",
                        {},
                        h("span", { class: "pill", text: e.kategori }),
                      ),
                      h("td", { text: e.ket || "—" }),
                      h(
                        "td",
                        { class: "act" },
                        w
                          ? [
                              h("button", {
                                class: "btn sm",
                                type: "button",
                                text: "Ubah",
                                onclick: () => openForm(E, e, render),
                              }),
                              " ",
                              h("button", {
                                class: "btn sm",
                                type: "button",
                                text: "Hapus",
                                onclick: async () => {
                                  if (await deleteRec(E, e)) render();
                                },
                              }),
                            ]
                          : null,
                      ),
                    ),
                  ),
                ),
              ),
            )
          : h("div", {
              class: "empty",
              text: "Belum ada kegiatan pada bulan ini.",
            }),
      ),
    );
  }
  function vProgram() {
    return featureShell(
      "program",
      "Program Sekolah",
      "Kalender pendidikan bulanan dan program kerja sekolah.",
      [
        { id: "kal", label: "Kalender Pendidikan", render: vKalender },
        {
          id: "prog",
          label: "Program Kerja",
          render: () =>
            viewEntity("program", {
              title: true,
              heading: "Program Kerja Sekolah",
            }),
        },
      ],
    );
  }

  /* ================= KURIKULUM ================= */
  function vMapelTab() {
    if (UI.mapelOpen && db.t.mapel.some((x) => x.id === UI.mapelOpen))
      return vNilaiMapel(UI.mapelOpen);
    UI.mapelOpen = "";
    const E = ENT.mapel,
      w = canWrite(E);
    const kl = sortedKelas();
    if (!kl.length)
      return emptyCard(
        "Belum ada kelas",
        "Tambahkan kelas lebih dulu di tab Kelas, lalu atur mata pelajaran tiap kelas di sini.",
        w
          ? h("button", {
              class: "btn primary",
              type: "button",
              text: "Ke tab Kelas",
              onclick: () => {
                UI.tab.kurikulum = "kelas";
                render();
              },
            })
          : null,
      );
    let selK = UI.mapelKelas;
    if (!kl.some((k) => k.id === selK)) selK = UI.mapelKelas = kl[0].id;
    const list = db.t.mapel.filter((x) => x.kelas === selK).sort(byNama);
    const sis = db.t.siswa.filter(
      (s) => s.kelas === selK && s.status === "Aktif",
    );
    const tiles = h("div", { class: "subjects" });
    list.forEach((mp) => {
      const idx = Math.max(0, Object.keys(MAPEL_ICONS).indexOf(mp.ikon));
      const g = db.t.guru.find((x) => x.id === mp.guru);
      const n = new Set(
        db.t.nilai.filter((x) => x.mapel === mp.id).map((x) => x.siswa),
      ).size;
      tiles.append(
        h(
          "div",
          { class: "subj tone-" + TONES[idx % TONES.length] },
          h(
            "button",
            {
              class: "subj-main",
              type: "button",
              "aria-label":
                "Buka nilai " +
                mp.nama +
                " kelas " +
                (kelasById(selK) || {}).nama,
              onclick: () => {
                UI.mapelOpen = mp.id;
                render();
                window.scrollTo(0, 0);
              },
            },
            h("span", { class: "ico" }, icon(mp.ikon || "buku")),
            h("b", { text: mp.nama }),
            h("small", { text: g ? g.nama : "Guru belum diisi" }),
            h("small", { text: n + " dari " + sis.length + " siswa bernilai" }),
          ),
          w
            ? h("button", {
                class: "btn ghost sm edit",
                type: "button",
                text: "Ubah",
                onclick: () => openForm(E, mp, render),
              })
            : null,
        ),
      );
    });
    if (w)
      tiles.append(
        h(
          "div",
          { class: "subj add" },
          h("button", {
            class: "btn",
            type: "button",
            text: "+ Tambah mata pelajaran",
            onclick: () =>
              openForm(E, null, render, { kelas: selK, ikon: "buku" }),
          }),
        ),
      );
    const salin = () => {
      const others = kl.filter(
        (k) => k.id !== selK && db.t.mapel.some((x) => x.kelas === k.id),
      );
      if (!others.length) {
        toast("Belum ada kelas lain yang punya mata pelajaran.");
        return;
      }
      const s = h(
        "select",
        { id: "cp-src" },
        others.map((k) => h("option", { value: k.id, text: k.nama })),
      );
      const m = modal(
        "Salin mata pelajaran",
        h(
          "div",
          { style: "display:flex;flex-direction:column;gap:12px" },
          h("p", {
            text:
              "Salin daftar mata pelajaran dari kelas lain ke kelas " +
              kelasById(selK).nama +
              ". Mata pelajaran yang namanya sudah ada dilewati. Nilai tidak ikut disalin.",
          }),
          h(
            "label",
            { class: "fld" },
            h("span", { text: "Salin dari kelas" }),
            s,
          ),
          h(
            "div",
            { class: "row end" },
            h("button", {
              class: "btn primary",
              type: "button",
              text: "Salin",
              onclick: () => {
                let n = 0;
                db.t.mapel
                  .filter((x) => x.kelas === s.value)
                  .forEach((x) => {
                    if (
                      !db.t.mapel.some(
                        (y) =>
                          y.kelas === selK &&
                          String(y.nama).toLowerCase() ===
                            String(x.nama).toLowerCase(),
                      )
                    ) {
                      const c = Object.assign({}, x, {
                        id: uid(),
                        kelas: selK,
                      });
                      delete c._c;
                      db.t.mapel.push(c);
                      n++;
                    }
                  });
                logAct(
                  "tambah",
                  "mapel · salin " + n + " ke " + kelasById(selK).nama,
                );
                save();
                m.close();
                toast(n + " mata pelajaran disalin.");
                render();
              },
            }),
          ),
        ),
      );
    };
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h("h2", { text: "Mata Pelajaran" }),
        h(
          "div",
          { class: "row" },
          w
            ? h("button", {
                class: "btn",
                type: "button",
                text: "Salin dari kelas lain",
                onclick: salin,
              })
            : null,
          dataButtons(E, () => list),
        ),
      ),
      chips(
        kl.map((k) => ({
          id: k.id,
          label:
            k.nama +
            " (" +
            db.t.mapel.filter((x) => x.kelas === k.id).length +
            ")",
        })),
        selK,
        (id) => {
          UI.mapelKelas = id;
          render();
        },
      ),
      h("p", {
        class: "small muted",
        text: "Ketuk ikon mata pelajaran untuk mengisi atau mengimpor nilai. Nilai otomatis masuk ke Transkrip Nilai.",
      }),
      list.length
        ? tiles
        : h(
            "div",
            { class: "stack" },
            emptyCard(
              "Belum ada mata pelajaran di kelas " + kelasById(selK).nama,
              w
                ? "Tambahkan satu per satu, salin dari kelas lain, atau impor dari berkas."
                : "Bidang Kurikulum belum mengisinya.",
            ),
            w ? tiles : null,
          ),
    );
  }
  function vNilaiMapel(id) {
    const mp = db.t.mapel.find((x) => x.id === id);
    const k = kelasById(mp.kelas) || { nama: "?" };
    const E = ENT.nilai,
      w = canWrite(E);
    const sem = UI.sem;
    const sis = db.t.siswa
      .filter((s) => s.kelas === mp.kelas && s.status === "Aktif")
      .sort(byNama);
    const recOf = (s) =>
      db.t.nilai.find(
        (n) => n.mapel === id && n.siswa === s.id && n.semester === sem,
      );
    const g = db.t.guru.find((x) => x.id === mp.guru);
    const inputs = {},
      akhirCells = {};
    let dirty = false;
    const colorize = (td, v) => {
      td.className =
        "num" + (v != null && mp.kkm != null && v < mp.kkm ? " below" : "");
    };
    const calc = (s) => {
      const vals = KOMP.map((c) => inputs[s.id][c].value.trim())
        .filter((x) => x !== "")
        .map((x) => Number(x.replace(",", ".")))
        .filter((x) => isFinite(x));
      const a = vals.length ? avg(vals) : null;
      akhirCells[s.id].textContent = f1(a);
      colorize(akhirCells[s.id], a);
    };
    const tbody = h("tbody");
    sis.forEach((s, i) => {
      const r = recOf(s) || {};
      inputs[s.id] = {};
      const tr = h(
        "tr",
        {},
        h("td", { class: "num", text: String(i + 1) }),
        h("td", { text: s.nis }),
        h("td", { text: s.nama }),
      );
      KOMP.forEach((c) => {
        const inp = h("input", {
          class: "nin",
          type: "number",
          min: "0",
          max: "100",
          step: "any",
          inputmode: "decimal",
          "aria-label": KOMP_L[c] + " " + s.nama,
          disabled: !w,
        });
        inp.value = r[c] == null ? "" : r[c];
        inputs[s.id][c] = inp;
        inp.addEventListener("input", () => {
          dirty = true;
          inp.classList.remove("bad");
          calc(s);
        });
        tr.append(h("td", { class: "num" }, inp));
      });
      akhirCells[s.id] = h("td", {});
      tr.append(akhirCells[s.id]);
      tbody.append(tr);
      calc(s);
    });
    const guard = async () =>
      !dirty ||
      (await confirmBox(
        "Ada perubahan nilai yang belum disimpan. Lanjutkan tanpa menyimpan?",
        "Lanjutkan",
        true,
      ));
    const simpan = () => {
      let bad = 0;
      const upd = [];
      sis.forEach((s) => {
        const o = {};
        KOMP.forEach((c) => {
          const el = inputs[s.id][c];
          const t = el.value.trim();
          if (t === "") return;
          const v = Number(t.replace(",", "."));
          if (!isFinite(v) || v < 0 || v > 100) {
            el.classList.add("bad");
            bad++;
          } else o[c] = v;
        });
        upd.push([s, o]);
      });
      if (bad) {
        toast(bad + " isian tidak valid. Nilai harus 0 sampai 100.");
        return;
      }
      let n = 0;
      upd.forEach(([s, o]) => {
        const ex = recOf(s);
        const has = Object.keys(o).length > 0;
        if (!has && ex) {
          db.t.nilai = db.t.nilai.filter((x) => x.id !== ex.id);
          n++;
        } else if (has && ex) {
          KOMP.forEach((c) => {
            delete ex[c];
          });
          Object.assign(ex, o);
          n++;
        } else if (has) {
          db.t.nilai.push(
            Object.assign(
              { id: uid(), mapel: id, siswa: s.id, semester: sem },
              o,
            ),
          );
          n++;
        }
      });
      logAct("ubah", "nilai · " + mp.nama + " " + k.nama + " · " + sem);
      save();
      dirty = false;
      toast("Nilai " + n + " siswa tersimpan.");
      render();
    };
    const header = [
      "NIS",
      "Nama",
      "Semester",
      "Tugas",
      "UH",
      "PTS",
      "PAS",
      "Nilai Akhir",
    ];
    const exportNilai = () =>
      exportTable(
        "nilai " + mp.nama + " " + k.nama,
        "nilai-" +
          mp.nama.toLowerCase().replace(/[^a-z0-9]+/g, "-") +
          "-" +
          k.nama,
        header,
        sis.map((s) => {
          const r = recOf(s) || {};
          const a = akhir(r);
          return [s.nis, s.nama, sem].concat(
            KOMP.map((c) => (r[c] == null ? "" : r[c])),
            [a == null ? "" : Math.round(a * 10) / 10],
          );
        }),
      );
    const impor = () => {
      let rows = null;
      const file = h("input", {
        type: "file",
        id: "nil-file",
        accept: ".csv,text/csv",
      });
      const res = h("div", {
        style: "display:flex;flex-direction:column;gap:8px",
      });
      const go = h("button", {
        class: "btn primary",
        type: "button",
        text: "Impor dan simpan",
        disabled: true,
      });
      const syn = {
        nis: ["nis"],
        tugas: ["tugas"],
        uh: ["uh", "ulangan harian"],
        pts: ["pts"],
        pas: ["pas"],
      };
      file.addEventListener("change", async () => {
        res.textContent = "";
        go.disabled = true;
        rows = null;
        const f = file.files && file.files[0];
        if (!f) return;
        try {
          const csv = parseCSV(await readTextFile(f, 3 * 1048576));
          if (csv.length < 2)
            throw new Error(
              "Berkas harus memuat baris judul dan minimal satu baris data.",
            );
          const head = csv[0].map((x) => x.trim().toLowerCase());
          const ix = {};
          Object.keys(syn).forEach((c) => {
            ix[c] = head.findIndex((x) => syn[c].includes(x));
          });
          if (ix.nis < 0)
            throw new Error(
              "Kolom NIS tidak ditemukan. Gunakan hasil Ekspor sebagai templat.",
            );
          if (!KOMP.some((c) => ix[c] >= 0))
            throw new Error("Tidak ada kolom nilai (Tugas, UH, PTS, PAS).");
          const ok = [],
            bad = [];
          csv.slice(1).forEach((r, i) => {
            const s = sis.find((x) => x.nis === String(r[ix.nis] || "").trim());
            if (!s) {
              bad.push(
                "Baris " +
                  (i + 2) +
                  ': NIS "' +
                  (r[ix.nis] || "") +
                  '" tidak ada di kelas ' +
                  k.nama,
              );
              return;
            }
            const o = {};
            let msg = "";
            KOMP.forEach((c) => {
              if (ix[c] < 0) return;
              const t = String(r[ix[c]] || "").trim();
              if (t === "") return;
              const v = Number(t.replace(",", "."));
              if (!isFinite(v) || v < 0 || v > 100)
                msg = KOMP_L[c] + " harus 0 sampai 100";
              else o[c] = v;
            });
            if (msg) bad.push("Baris " + (i + 2) + ": " + msg);
            else ok.push([s, o]);
          });
          rows = ok;
          res.append(
            h("div", {
              class: "note",
              text:
                ok.length +
                " baris valid, " +
                bad.length +
                " baris ditolak. Nilai disimpan untuk Semester " +
                sem +
                ". Kolom yang tidak ada di berkas tidak diubah.",
            }),
          );
          if (bad.length)
            res.append(
              h("pre", { class: "out", text: bad.slice(0, 8).join("\n") }),
            );
          go.disabled = !ok.length;
        } catch (e) {
          res.append(
            h("div", {
              class: "note bad",
              text: e.message || "Berkas tidak dapat dibaca.",
            }),
          );
        }
      });
      go.addEventListener("click", () => {
        rows.forEach(([s, o]) => {
          const ex = recOf(s);
          if (ex) Object.assign(ex, o);
          else
            db.t.nilai.push(
              Object.assign(
                { id: uid(), mapel: id, siswa: s.id, semester: sem },
                o,
              ),
            );
        });
        logAct(
          "impor",
          "nilai · " + mp.nama + " " + k.nama + " · " + rows.length + " siswa",
        );
        save();
        mm.close();
        dirty = false;
        toast("Nilai " + rows.length + " siswa diimpor.");
        render();
      });
      const mm = modal(
        "Impor nilai " + mp.nama + " · " + k.nama,
        h(
          "div",
          { style: "display:flex;flex-direction:column;gap:12px" },
          h("div", {
            class: "note",
            text: "Berkas CSV dengan kolom NIS, Tugas, UH, PTS, PAS. Gunakan hasil Ekspor sebagai templat. Perubahan di tabel yang belum disimpan akan hilang.",
          }),
          h(
            "label",
            { class: "fld" },
            h("span", { text: "Berkas CSV (Semester " + sem + ")" }),
            file,
          ),
          res,
          h("div", { class: "row end" }, go),
        ),
        { wide: true },
      );
    };
    const semSel = h(
      "select",
      { id: "nil-sem", "aria-label": "Semester" },
      ["Ganjil", "Genap"].map((o) =>
        h("option", { value: o, text: "Semester " + o }),
      ),
    );
    semSel.value = sem;
    semSel.addEventListener("change", async () => {
      if (await guard()) {
        UI.sem = semSel.value;
        render();
      } else semSel.value = sem;
    });
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h(
          "div",
          { class: "row" },
          h("button", {
            class: "btn",
            type: "button",
            text: "← Semua mata pelajaran",
            onclick: async () => {
              if (await guard()) {
                UI.mapelOpen = "";
                render();
              }
            },
          }),
          h("span", { class: "ico tone-b" }, icon(mp.ikon || "buku")),
          h(
            "div",
            {},
            h("h2", { text: mp.nama + " · Kelas " + k.nama }),
            h("small", {
              class: "muted",
              text:
                (g ? g.nama : "Guru belum diisi") +
                (mp.kkm != null ? " · batas ketuntasan " + mp.kkm : ""),
            }),
          ),
        ),
        h(
          "div",
          { class: "row" },
          semSel,
          h("button", {
            class: "btn",
            type: "button",
            text: "Ekspor",
            onclick: exportNilai,
          }),
          w
            ? h("button", {
                class: "btn",
                type: "button",
                text: "Impor nilai",
                onclick: impor,
              })
            : null,
          w
            ? h("button", {
                class: "btn primary",
                type: "button",
                text: "Simpan nilai",
                onclick: simpan,
              })
            : null,
        ),
      ),
      !w
        ? h("div", {
            class: "note warn",
            text: "Anda hanya dapat melihat nilai ini.",
          })
        : null,
      sis.length
        ? h(
            "div",
            { class: "tbl" },
            h(
              "table",
              {},
              h(
                "thead",
                {},
                h(
                  "tr",
                  {},
                  ["No", "NIS", "Nama"].map((x) => h("th", { text: x })),
                  KOMP.map((c) => h("th", { class: "num", text: KOMP_L[c] })),
                  h("th", { class: "num", text: "Nilai akhir" }),
                ),
              ),
              tbody,
            ),
          )
        : emptyCard(
            "Belum ada siswa aktif di kelas " + k.nama,
            "Tambahkan siswa di fitur Siswa dan pilih kelas ini.",
          ),
      h("p", {
        class: "small muted",
        text: "Nilai akhir = rata-rata komponen yang terisi, semua komponen berbobot sama. Pembobotan khusus belum diterapkan. Sel merah menandakan nilai akhir di bawah batas ketuntasan mata pelajaran.",
      }),
    );
  }
  function transkripRows(s) {
    const ids = new Set(
      db.t.mapel.filter((x) => x.kelas === s.kelas).map((x) => x.id),
    );
    db.t.nilai.forEach((n) => {
      if (n.siswa === s.id) ids.add(n.mapel);
    });
    const rows = [...ids]
      .map((i) => db.t.mapel.find((x) => x.id === i))
      .filter(Boolean)
      .map((mp) => {
        const gv = db.t.nilai.find(
            (n) =>
              n.siswa === s.id && n.mapel === mp.id && n.semester === "Ganjil",
          ),
          gn = db.t.nilai.find(
            (n) =>
              n.siswa === s.id && n.mapel === mp.id && n.semester === "Genap",
          );
        const a = gv ? akhir(gv) : null,
          b = gn ? akhir(gn) : null;
        const all = [a, b].filter((x) => x != null);
        return {
          mp,
          kelas: (kelasById(mp.kelas) || {}).nama || "",
          a,
          b,
          rata: all.length ? avg(all) : null,
        };
      });
    rows.sort(
      (x, y) =>
        x.kelas.localeCompare(y.kelas, "id", { numeric: true }) ||
        x.mp.nama.localeCompare(y.mp.nama, "id"),
    );
    return rows;
  }
  function vTranskrip() {
    const kl = sortedKelas();
    const tr = UI.tr;
    if (!kl.length || !db.t.siswa.length)
      return emptyCard(
        "Belum ada data",
        "Tambahkan kelas dan siswa, lalu isi nilai lewat ikon mata pelajaran.",
      );
    if (!tr.kelas || !kl.some((k) => k.id === tr.kelas)) tr.kelas = kl[0].id;
    const sis = db.t.siswa.filter((s) => s.kelas === tr.kelas).sort(byNama);
    if (!sis.some((s) => s.id === tr.siswa)) tr.siswa = sis[0] ? sis[0].id : "";
    const s = sis.find((x) => x.id === tr.siswa);
    const head = [
      "Siswa",
      "NIS",
      "Kelas mata pelajaran",
      "Mata pelajaran",
      "Semester Ganjil",
      "Semester Genap",
      "Rata-rata",
    ];
    const rowsFor = (x) =>
      transkripRows(x).map((r) => [
        x.nama,
        x.nis,
        r.kelas,
        r.mp.nama,
        r.a == null ? "" : Math.round(r.a * 10) / 10,
        r.b == null ? "" : Math.round(r.b * 10) / 10,
        r.rata == null ? "" : Math.round(r.rata * 10) / 10,
      ]);
    const sel = h(
      "select",
      { id: "tr-siswa", "aria-label": "Siswa" },
      sis.map((x) =>
        h("option", { value: x.id, text: x.nama + " (" + x.nis + ")" }),
      ),
    );
    sel.value = tr.siswa;
    sel.addEventListener("change", () => {
      tr.siswa = sel.value;
      render();
    });
    let body;
    if (!s)
      body = emptyCard("Tidak ada siswa di kelas ini", "Pilih kelas lain.");
    else {
      const rows = transkripRows(s);
      const all = rows.map((r) => r.rata).filter((x) => x != null);
      body = h(
        "div",
        { class: "card" },
        h(
          "div",
          { class: "card-h" },
          h(
            "div",
            {},
            h("h3", { text: s.nama }),
            h("small", {
              class: "muted",
              text:
                "NIS " +
                s.nis +
                (s.nisn ? " · NISN " + s.nisn : "") +
                " · " +
                ((kelasById(s.kelas) || {}).nama || "tanpa kelas") +
                " · status " +
                s.status,
            }),
          ),
        ),
        rows.length
          ? h(
              "div",
              { class: "tbl" },
              h(
                "table",
                {},
                h(
                  "thead",
                  {},
                  h(
                    "tr",
                    {},
                    h("th", { text: "Kelas" }),
                    h("th", { text: "Mata pelajaran" }),
                    h("th", { class: "num", text: "Ganjil" }),
                    h("th", { class: "num", text: "Genap" }),
                    h("th", { class: "num", text: "Rata-rata" }),
                  ),
                ),
                h(
                  "tbody",
                  {},
                  rows.map((r) =>
                    h(
                      "tr",
                      {},
                      h("td", { text: r.kelas }),
                      h("td", { text: r.mp.nama }),
                      h("td", {
                        class:
                          "num" +
                          (r.a != null && r.mp.kkm != null && r.a < r.mp.kkm
                            ? " below"
                            : ""),
                        text: f1(r.a),
                      }),
                      h("td", {
                        class:
                          "num" +
                          (r.b != null && r.mp.kkm != null && r.b < r.mp.kkm
                            ? " below"
                            : ""),
                        text: f1(r.b),
                      }),
                      h("td", { class: "num", text: f1(r.rata) }),
                    ),
                  ),
                  h(
                    "tr",
                    {},
                    h("td", {
                      colspan: 4,
                      text: "Rata-rata seluruh mata pelajaran",
                    }),
                    h("td", {
                      class: "num",
                      style: "font-weight:700",
                      text: f1(all.length ? avg(all) : null),
                    }),
                  ),
                ),
              ),
            )
          : h("div", {
              class: "empty",
              text: "Kelas siswa ini belum punya mata pelajaran.",
            }),
        h("p", {
          class: "small muted",
          style: "margin-top:10px",
          text: "Transkrip dibaca langsung dari nilai yang diinput lewat ikon mata pelajaran. Setiap kali nilai disimpan atau diimpor, transkrip ikut berubah. Rata-rata dihitung tanpa pembobotan khusus.",
        }),
      );
    }
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h("h2", { text: "Transkrip Nilai" }),
        h(
          "div",
          { class: "row" },
          h("button", {
            class: "btn",
            type: "button",
            text: "Ekspor siswa ini",
            disabled: !s,
            onclick: () =>
              s &&
              exportTable(
                "transkrip " + s.nama,
                "transkrip-" + s.nis,
                head,
                rowsFor(s),
              ),
          }),
          h("button", {
            class: "btn",
            type: "button",
            text: "Ekspor satu kelas",
            onclick: () =>
              exportTable(
                "transkrip kelas",
                "transkrip-kelas-" + (kelasById(tr.kelas) || {}).nama,
                head,
                [].concat(...sis.map(rowsFor)),
              ),
          }),
        ),
      ),
      chips(
        kl.map((k) => ({ id: k.id, label: k.nama })),
        tr.kelas,
        (id) => {
          tr.kelas = id;
          tr.siswa = "";
          render();
        },
      ),
      h(
        "label",
        { class: "fld", style: "max-width:360px" },
        h("span", { text: "Siswa" }),
        sel,
      ),
      body,
    );
  }
  function vKurikulum() {
    return featureShell(
      "kurikulum",
      "Kurikulum",
      "Mata pelajaran per kelas, input dan impor nilai, serta transkrip nilai.",
      [
        { id: "mapel", label: "Mata Pelajaran", render: vMapelTab },
        { id: "transkrip", label: "Transkrip Nilai", render: vTranskrip },
        { id: "nilai", label: "Data Nilai", render: () => viewEntity("nilai") },
        { id: "kelas", label: "Kelas", render: () => viewEntity("kelas") },
      ],
    );
  }
  /* ================= KESISWAAN ================= */
  function vRekapKelas() {
    const kl = sortedKelas();
    if (!kl.length)
      return emptyCard(
        "Belum ada kelas",
        "Tambahkan kelas di fitur Kurikulum.",
      );
    const rows = kl.map((k) => {
      const pl = db.t.pelanggaran.filter((p) => siswaKelas(p) === k.id),
        pr = db.t.prestasi.filter((p) => siswaKelas(p) === k.id);
      return [
        k.nama,
        db.t.siswa.filter((s) => s.kelas === k.id && s.status === "Aktif")
          .length,
        pl.length,
        pl.reduce((a, p) => a + (p.poin || 0), 0),
        pr.length,
      ];
    });
    const head = [
      "Kelas",
      "Siswa aktif",
      "Jumlah pelanggaran",
      "Total poin pelanggaran",
      "Jumlah prestasi",
    ];
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h("h2", { text: "Rekap per Kelas" }),
        h("button", {
          class: "btn",
          type: "button",
          text: "Ekspor",
          onclick: () =>
            exportTable("rekap kesiswaan", "rekap-kesiswaan", head, rows),
        }),
      ),
      h(
        "div",
        { class: "tbl" },
        h(
          "table",
          {},
          h(
            "thead",
            {},
            h(
              "tr",
              {},
              head.map((x, i) => h("th", { class: i ? "num" : "", text: x })),
            ),
          ),
          h(
            "tbody",
            {},
            rows.map((r) =>
              h(
                "tr",
                {},
                r.map((x, i) =>
                  h("td", { class: i ? "num" : "", text: String(x) }),
                ),
              ),
            ),
          ),
        ),
      ),
      h("p", {
        class: "small muted",
        text: "Total poin hanya menjumlahkan poin yang diisi pada setiap catatan pelanggaran.",
      }),
    );
  }
  function vKesiswaan() {
    return featureShell(
      "kesiswaan",
      "Kesiswaan",
      "Pelanggaran dan prestasi siswa, dikelompokkan per kelas.",
      [
        {
          id: "pel",
          label: "Pelanggaran Siswa",
          render: () => viewEntity("pelanggaran"),
        },
        {
          id: "pre",
          label: "Prestasi Siswa",
          render: () => viewEntity("prestasi"),
        },
        { id: "rekap", label: "Rekap per Kelas", render: vRekapKelas },
      ],
    );
  }

  /* ================= ABSENSI ================= */
  function vAbsensi() {
    const E = ENT.absensi,
      w = canWrite(E);
    const kl = sortedKelas();
    if (!kl.length)
      return h(
        "div",
        { class: "wrap" },
        h("a", { class: "back", href: "#beranda", text: "← Beranda" }),
        h("h1", { text: "Absensi" }),
        emptyCard("Belum ada kelas", "Tambahkan kelas dan siswa lebih dulu."),
      );
    const A = UI.abs;
    if (!kl.some((k) => k.id === A.kelas)) A.kelas = kl[0].id;
    if (!/^\d{4}-\d{2}$/.test(A.ym || "")) A.ym = today().slice(0, 7);
    const parts = A.ym.split("-").map(Number),
      Y = parts[0],
      M = parts[1],
      nd = new Date(Y, M, 0).getDate();
    const sis = db.t.siswa
      .filter((s) => s.kelas === A.kelas && s.status === "Aktif")
      .sort(byNama);
    const map = new Map();
    db.t.absensi.forEach((r) => {
      if (r.tgl.slice(0, 7) === A.ym) map.set(r.siswa + "|" + r.tgl, r);
    });
    const libur = new Set();
    db.t.kegiatan
      .filter((e) => e.kategori === "Hari Libur")
      .forEach((e) => {
        for (let d = 1; d <= nd; d++) {
          const ds = A.ym + "-" + pad2(d);
          if (e.mulai <= ds && (e.selesai || e.mulai) >= ds) libur.add(ds);
        }
      });
    const recap = {},
      recapCells = {};
    const codes = KODE.map((x) => x.k);
    const calcRecap = (sid) => {
      const c = {};
      codes.forEach((k) => (c[k] = 0));
      for (let d = 1; d <= nd; d++) {
        const r = map.get(sid + "|" + A.ym + "-" + pad2(d));
        if (r && c[r.kode] != null) c[r.kode]++;
      }
      recap[sid] = c;
      codes.forEach((k) => {
        recapCells[sid][k].textContent = c[k] || "";
      });
    };
    const setCode = (s, date, btn, code) => {
      if (!w) return;
      const key = s.id + "|" + date;
      const ex = map.get(key);
      if (ex && ex.kode === code) {
        db.t.absensi = db.t.absensi.filter((x) => x !== ex);
        map.delete(key);
        btn.textContent = "";
        btn.className = "cell";
      } else if (ex) {
        ex.kode = code;
        btn.textContent = code;
        btn.className = "cell k-" + code;
      } else {
        const nr = { id: uid(), tgl: date, siswa: s.id, kode: code };
        db.t.absensi.push(nr);
        map.set(key, nr);
        btn.textContent = code;
        btn.className = "cell k-" + code;
      }
      calcRecap(s.id);
      saveSoon();
      const lk = A.kelas + A.ym;
      if (!UI.logged[lk]) {
        UI.logged[lk] = 1;
        logAct(
          "ubah",
          "absensi · " + (kelasById(A.kelas) || {}).nama + " · " + A.ym,
        );
      }
    };
    const thead = h("tr", {}, h("th", { class: "nm", text: "Nama siswa" }));
    const dayBtns = {};
    for (let d = 1; d <= nd; d++) {
      const date = A.ym + "-" + pad2(d);
      const dow = new Date(Y, M - 1, d).getDay();
      const hd = h("button", {
        type: "button",
        class: "dh",
        title: w
          ? "Isi Hadir untuk semua siswa yang masih kosong pada tanggal " + d
          : "",
        disabled: !w,
        "aria-label": "Tanggal " + d + (w ? ", isi hadir semua" : ""),
        text: String(d),
      });
      hd.addEventListener("click", () => {
        sis.forEach((s) => {
          if (!map.get(s.id + "|" + date))
            setCode(s, date, dayBtns[s.id + "|" + date], "H");
        });
      });
      thead.append(
        h("th", { class: dow === 0 ? "sun" : "", title: fmtDate(date) }, hd),
      );
    }
    codes.forEach((k) =>
      thead.append(
        h("th", {
          class: "rk k-" + k,
          title: KODE.find((x) => x.k === k).l,
          text: k,
        }),
      ),
    );
    const tbody = h("tbody");
    sis.forEach((s, i) => {
      const tr = h(
        "tr",
        {},
        h("td", { class: "nm", title: s.nama, text: i + 1 + ". " + s.nama }),
      );
      recapCells[s.id] = {};
      for (let d = 1; d <= nd; d++) {
        const date = A.ym + "-" + pad2(d);
        const dow = new Date(Y, M - 1, d).getDay();
        const r = map.get(s.id + "|" + date);
        const b = h("button", {
          type: "button",
          class: "cell" + (r ? " k-" + r.kode : ""),
          "aria-label": s.nama + ", tanggal " + d,
          disabled: !w,
          text: r ? r.kode : "",
        });
        b.addEventListener("click", () => setCode(s, date, b, A.kode));
        dayBtns[s.id + "|" + date] = b;
        tr.append(
          h(
            "td",
            {
              class: libur.has(date) ? "lib" : dow === 0 ? "sun" : "",
              title: libur.has(date)
                ? "Hari libur (dari Kalender Pendidikan)"
                : "",
            },
            b,
          ),
        );
      }
      codes.forEach((k) => {
        const c = h("td", { class: "rk" });
        recapCells[s.id][k] = c;
        tr.append(c);
      });
      tbody.append(tr);
      calcRecap(s.id);
    });
    const kodeBar = h(
      "div",
      { class: "kode", role: "group", "aria-label": "Kode absensi" },
      KODE.map((x) => {
        const b = h("button", {
          type: "button",
          class: "k-" + x.k,
          "aria-pressed": String(A.kode === x.k),
          title: x.l,
          text: x.k + " · " + x.l,
          onclick: () => {
            A.kode = x.k;
            kodeBar
              .querySelectorAll("button")
              .forEach((y) => y.setAttribute("aria-pressed", String(y === b)));
          },
        });
        return b;
      }),
    );
    const monthIn = h("input", {
      type: "month",
      id: "abs-bulan",
      "aria-label": "Bulan",
      value: A.ym,
      style: "width:auto",
    });
    monthIn.addEventListener("change", () => {
      if (/^\d{4}-\d{2}$/.test(monthIn.value)) {
        A.ym = monthIn.value;
        render();
      }
    });
    const kSel = h(
      "select",
      { id: "abs-kelas", "aria-label": "Kelas", style: "width:auto" },
      kl.map((k) => h("option", { value: k.id, text: "Kelas " + k.nama })),
    );
    kSel.value = A.kelas;
    kSel.addEventListener("change", () => {
      A.kelas = kSel.value;
      render();
    });
    const head = ["No", "NIS", "Nama"].concat(
      Array.from({ length: nd }, (_, i) => String(i + 1)),
      codes,
    );
    const exportGrid = () =>
      exportTable(
        "absensi " + A.ym,
        "absensi-" + (kelasById(A.kelas) || {}).nama + "-" + A.ym,
        head,
        sis.map((s, i) =>
          [i + 1, s.nis, s.nama].concat(
            Array.from({ length: nd }, (_, d) => {
              const r = map.get(s.id + "|" + A.ym + "-" + pad2(d + 1));
              return r ? r.kode : "";
            }),
            codes.map((k) => recap[s.id][k]),
          ),
        ),
      );
    return h(
      "div",
      { class: "wrap" },
      h(
        "div",
        { class: "page-h" },
        h(
          "div",
          {},
          h("a", { class: "back", href: "#beranda", text: "← Beranda" }),
          h("h1", { text: "Absensi" }),
          h("p", {
            text: "Absensi siswa per kelas. Pilih kode, lalu ketuk kotak tanggal siswa.",
          }),
        ),
      ),
      h(
        "div",
        { class: "card stack" },
        h(
          "div",
          { class: "row", style: "justify-content:space-between" },
          h("div", { class: "row" }, kSel, monthIn),
          h(
            "div",
            { class: "row" },
            h("button", {
              class: "btn",
              type: "button",
              text: "Ekspor tabel bulan ini",
              onclick: exportGrid,
            }),
            dataButtons(E, () =>
              db.t.absensi.filter(
                (r) => siswaKelas(r) === A.kelas && r.tgl.slice(0, 7) === A.ym,
              ),
            ),
          ),
        ),
        w
          ? h(
              "div",
              { class: "stack" },
              h("span", {
                class: "small muted",
                text: "Kode yang dipakai saat mengetuk kotak (ketuk lagi untuk menghapus):",
              }),
              kodeBar,
              h("span", {
                class: "small muted",
                text: "Ketuk angka tanggal untuk mengisi Hadir bagi semua siswa yang masih kosong pada hari itu. Perubahan tersimpan otomatis. Kolom merah muda adalah hari libur dari Kalender Pendidikan.",
              }),
            )
          : h("div", {
              class: "note warn",
              text: "Anda hanya dapat melihat absensi ini.",
            }),
        sis.length
          ? h(
              "div",
              { class: "abs-wrap" },
              h("table", { class: "abs" }, h("thead", {}, thead), tbody),
            )
          : h("div", {
              class: "empty",
              text: "Tidak ada siswa aktif di kelas ini.",
            }),
        h(
          "div",
          { class: "legend" },
          KODE.map((x) =>
            h(
              "span",
              {},
              h("b", { class: "pill k-" + x.k, text: x.k }),
              " " + x.l,
            ),
          ),
        ),
      ),
    );
  }

  /* ================= SARANA PRASARANA ================= */
  function vProgres() {
    const E = ENT.kerusakan,
      w = canWrite(ENT.sarpras || E),
      wp = canWrite(ENT.perbaikan);
    const f = UI.prog;
    const all = db.t.kerusakan
      .slice()
      .sort(
        (a, b) =>
          (a.status === "Selesai") - (b.status === "Selesai") ||
          String(b.tgl).localeCompare(String(a.tgl)),
      );
    const list = all.filter(
      (k) =>
        f === "all" ||
        (f === "done" ? k.status === "Selesai" : k.status !== "Selesai"),
    );
    const cnt = {};
    STAGES.forEach((s) => (cnt[s] = all.filter((k) => k.status === s).length));
    const head = [
      "Tanggal",
      "Barang/lokasi",
      "Uraian",
      "Tingkat",
      "Tahap",
      "Perbaikan (progres %)",
      "Pelaksana",
    ];
    const rows = all.map((k) => {
      const pb = db.t.perbaikan.filter((p) => p.kerusakan === k.id);
      return [
        k.tgl,
        (db.t.inventaris.find((x) => x.id === k.barang) || {}).nama ||
          k.lokasi ||
          "",
        k.uraian,
        k.tingkat,
        k.status,
        pb.map((p) => p.tindakan + " (" + p.persen + "%)").join("; "),
        pb
          .map((p) => p.pelaksana || "")
          .filter(Boolean)
          .join("; "),
      ];
    });
    const ubahTahap = (k) => {
      const s = h(
        "select",
        { id: "pg-tahap" },
        STAGES.map((x) => h("option", { value: x, text: x })),
      );
      s.value = k.status;
      const c = h("textarea", {
        id: "pg-cat",
        placeholder: "Catatan (opsional)",
      });
      const m = modal(
        "Perbarui tahap penanganan",
        h(
          "div",
          { style: "display:flex;flex-direction:column;gap:12px" },
          h("label", { class: "fld" }, h("span", { text: "Tahap" }), s),
          h("label", { class: "fld" }, h("span", { text: "Catatan" }), c),
          h(
            "div",
            { class: "row end" },
            h("button", {
              class: "btn primary",
              type: "button",
              text: "Simpan",
              onclick: () => {
                if (s.value !== k.status || c.value.trim()) {
                  k.status = s.value;
                  k.riwayat = (Array.isArray(k.riwayat) ? k.riwayat : [])
                    .concat([
                      {
                        t: new Date().toISOString(),
                        s: s.value,
                        c: c.value.trim().slice(0, 300),
                      },
                    ])
                    .slice(-60);
                  logAct("ubah", "kerusakan · tahap " + s.value);
                  save();
                  toast("Progres diperbarui.");
                }
                m.close();
                render();
              },
            }),
          ),
        ),
      );
    };
    const cards = list.map((k) => {
      const cur = STAGES.indexOf(k.status);
      const pb = db.t.perbaikan.filter((p) => p.kerusakan === k.id);
      const rw = (Array.isArray(k.riwayat) ? k.riwayat : [])
        .filter((x) => x && typeof x === "object")
        .slice(-4)
        .reverse();
      return h(
        "div",
        { class: "card prog" },
        h(
          "div",
          {
            class: "row",
            style: "justify-content:space-between;align-items:flex-start",
          },
          h(
            "div",
            {},
            h("h3", {
              text:
                (db.t.inventaris.find((x) => x.id === k.barang) || {}).nama ||
                k.lokasi ||
                "Kerusakan",
            }),
            h("small", {
              class: "muted",
              text:
                fmtDate(k.tgl) +
                (k.lokasi ? " · " + k.lokasi : "") +
                (k.pelapor ? " · pelapor " + k.pelapor : ""),
            }),
          ),
          h("span", {
            class: "pill " + (LEVEL_T[k.tingkat] || ""),
            text: "Kerusakan " + String(k.tingkat || "").toLowerCase(),
          }),
        ),
        h("p", { class: "small", text: k.uraian }),
        h(
          "ol",
          { class: "steps", "aria-label": "Tahap penanganan" },
          STAGES.map((st, i) =>
            h("li", {
              class: i < cur ? "done" : i === cur ? "done now" : "",
              "aria-current": i === cur ? "step" : null,
              text: st,
            }),
          ),
        ),
        pb.length
          ? h(
              "div",
              { class: "bars" },
              pb.map((p) => {
                const fl = h("div", {
                  class: "bar-fill " + (p.status === "Selesai" ? "good" : ""),
                });
                fl.style.width = (p.persen || 0) + "%";
                return h(
                  "div",
                  {
                    class: "bar-row",
                    style: "grid-template-columns:minmax(90px,1fr) 1fr 44px",
                  },
                  h("span", {
                    class: "bar-label",
                    title: p.tindakan + " (" + p.status + ")",
                    text: p.tindakan,
                  }),
                  h("div", { class: "bar-track" }, fl),
                  h("span", { class: "bar-val", text: (p.persen || 0) + "%" }),
                );
              }),
            )
          : h("p", {
              class: "small muted",
              text: "Belum ada catatan perbaikan.",
            }),
        rw.length
          ? h(
              "ul",
              { class: "hist" },
              rw.map((x) =>
                h("li", {
                  text:
                    new Date(x.t).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }) +
                    " · " +
                    String(x.s || "") +
                    (x.c ? " · " + String(x.c).slice(0, 200) : ""),
                }),
              ),
            )
          : null,
        h(
          "div",
          { class: "row" },
          w
            ? h("button", {
                class: "btn sm primary",
                type: "button",
                text: "Perbarui tahap",
                onclick: () => ubahTahap(k),
              })
            : null,
          wp
            ? h("button", {
                class: "btn sm",
                type: "button",
                text: "Tambah perbaikan",
                onclick: () =>
                  openForm(ENT.perbaikan, null, render, {
                    kerusakan: k.id,
                    persen: 0,
                    status: "Direncanakan",
                  }),
              })
            : null,
        ),
      );
    });
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h("h2", { text: "Progres Kerusakan dan Perbaikan" }),
        h("button", {
          class: "btn",
          type: "button",
          text: "Ekspor progres",
          onclick: () =>
            exportTable("progres kerusakan", "progres-kerusakan", head, rows),
        }),
      ),
      h(
        "div",
        { class: "stats" },
        STAGES.map((s) =>
          h(
            "div",
            { class: "stat" },
            h("b", { text: String(cnt[s]) }),
            h("span", { text: s }),
          ),
        ),
      ),
      chips(
        [
          { id: "open", label: "Belum selesai" },
          { id: "done", label: "Selesai" },
          { id: "all", label: "Semua" },
        ],
        f,
        (id) => {
          UI.prog = id;
          render();
        },
      ),
      cards.length
        ? h("div", { class: "cols" }, cards)
        : emptyCard(
            "Tidak ada data",
            "Laporkan kerusakan di tab Kerusakan, lalu pantau tahapnya di sini.",
          ),
    );
  }
  function vSarpras() {
    return featureShell(
      "sarpras",
      "Sarana Prasarana",
      "Inventaris, peminjaman, kerusakan, perbaikan, dan progres penanganannya.",
      [
        {
          id: "inv",
          label: "Inventaris",
          render: () => viewEntity("inventaris"),
        },
        {
          id: "pinjam",
          label: "Peminjaman",
          render: () => viewEntity("pinjam"),
        },
        {
          id: "rusak",
          label: "Kerusakan",
          render: () => viewEntity("kerusakan"),
        },
        {
          id: "baik",
          label: "Perbaikan",
          render: () => viewEntity("perbaikan"),
        },
        { id: "progres", label: "Progres", render: vProgres },
      ],
    );
  }
  /* ================= PENDIDIK ================= */
  function vPendidik() {
    const E = ENT.guru,
      w = canWrite(E);
    const st = UI.st.guruCards || (UI.st.guruCards = { q: "", s: "" });
    const grid = h("div", { class: "people" });
    const count = h("span", { class: "small muted" });
    const rowsNow = () => {
      let r = db.t.guru.slice().sort(byNama);
      if (st.s) r = r.filter((x) => x.status === st.s);
      const q = st.q.trim().toLowerCase();
      if (q)
        r = r.filter((x) =>
          E.fields.some((f) =>
            String(cellText(E, f, x))
              .toLowerCase()
              .includes(q),
          ),
        );
      return r;
    };
    const profil = (g) => {
      const mapelAmpu = db.t.mapel
        .filter((x) => x.guru === g.id)
        .map(
          (x) => x.nama + " (" + ((kelasById(x.kelas) || {}).nama || "?") + ")",
        );
      const wali = db.t.kelas.filter((k) => k.wali === g.id).map((k) => k.nama);
      const extra = h(
        "div",
        { class: "stack" },
        wali.length
          ? h("p", { class: "small", text: "Wali kelas: " + wali.join(", ") })
          : null,
        mapelAmpu.length
          ? h("p", {
              class: "small",
              text: "Mengampu di aplikasi ini: " + mapelAmpu.join(", "),
            })
          : null,
        w
          ? h(
              "div",
              { class: "row end" },
              h("button", {
                class: "btn",
                type: "button",
                text: "Ubah",
                onclick: () => {
                  document.querySelectorAll(".ov").forEach((o) => o.remove());
                  openForm(E, g, render);
                },
              }),
              h("button", {
                class: "btn",
                type: "button",
                text: "Hapus",
                onclick: async () => {
                  if (await deleteRec(E, g)) {
                    document.querySelectorAll(".ov").forEach((o) => o.remove());
                    render();
                  }
                },
              }),
            )
          : null,
      );
      showDetail(E, g, extra);
    };
    function draw() {
      grid.textContent = "";
      const rows = rowsNow();
      if (!rows.length)
        grid.append(
          h(
            "div",
            { class: "empty", style: "grid-column:1/-1" },
            h("b", {
              text: db.t.guru.length
                ? "Tidak ada yang cocok"
                : "Belum ada data pendidik",
            }),
            h("span", {
              text: w ? 'Klik "Tambah" atau impor dari berkas CSV.' : "",
            }),
          ),
        );
      rows.forEach((g, i) => {
        const ini = String(g.nama)
          .split(/\s+/)
          .slice(0, 2)
          .map((x) => x[0] || "")
          .join("")
          .toUpperCase();
        grid.append(
          h(
            "button",
            {
              type: "button",
              class: "person tone-" + TONES[i % TONES.length],
              onclick: () => profil(g),
              "aria-label": "Profil " + g.nama,
            },
            h("span", { class: "avatar", text: ini }),
            h(
              "div",
              {},
              h("b", { text: g.nama }),
              h("small", { text: g.jabatan || g.mapel || "—" }),
              h("small", {
                text: [g.status, g.nip].filter(Boolean).join(" · "),
              }),
            ),
          ),
        );
      });
      count.textContent =
        rows.length + " dari " + db.t.guru.length + " pendidik";
    }
    const q = h("input", {
      class: "search",
      type: "search",
      placeholder: "Cari pendidik…",
      "aria-label": "Cari pendidik",
      value: st.q,
    });
    q.addEventListener("input", () => {
      st.q = q.value;
      draw();
    });
    const s = h(
      "select",
      { "aria-label": "Status kepegawaian" },
      h("option", { value: "", text: "Semua status" }),
      ["Tetap", "Kontrak", "Honorer"].map((o) =>
        h("option", { value: o, text: o }),
      ),
    );
    s.value = st.s;
    s.addEventListener("change", () => {
      st.s = s.value;
      draw();
    });
    draw();
    return h(
      "div",
      { class: "wrap" },
      h(
        "div",
        { class: "page-h" },
        h(
          "div",
          {},
          h("a", { class: "back", href: "#beranda", text: "← Beranda" }),
          h("h1", { text: "Pendidik" }),
          h("p", {
            text: "Profil pendidik. Ketuk kartu untuk melihat profil lengkap.",
          }),
        ),
      ),
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h("div", { class: "tools", style: "flex:1" }, q, s, count),
        h(
          "div",
          { class: "row" },
          dataButtons(E, rowsNow),
          w
            ? h("button", {
                class: "btn primary",
                type: "button",
                text: "Tambah",
                onclick: () => openForm(E, null, render),
              })
            : null,
        ),
      ),
      !w
        ? h("div", {
            class: "note warn",
            text: "Anda hanya dapat melihat profil pendidik.",
          })
        : null,
      grid,
    );
  }

  /* ================= SISWA ================= */
  function ikhtisarData(kelasId) {
    const abs = {};
    db.t.absensi.forEach((a) => {
      const c = abs[a.siswa] || (abs[a.siswa] = {});
      c[a.kode] = (c[a.kode] || 0) + 1;
    });
    return db.t.siswa
      .filter((s) => s.status === "Aktif" && (!kelasId || s.kelas === kelasId))
      .sort(byNama)
      .map((s) => {
        const nl = db.t.nilai
          .filter((n) => n.siswa === s.id)
          .map(akhir)
          .filter((x) => x != null);
        const pl = db.t.pelanggaran.filter((p) => p.siswa === s.id),
          pr = db.t.prestasi.filter((p) => p.siswa === s.id);
        return {
          s,
          rata: nl.length ? avg(nl) : null,
          nMapel: nl.length,
          pl: pl.length,
          poin: pl.reduce((a, p) => a + (p.poin || 0), 0),
          pr: pr.length,
          ab: abs[s.id] || {},
        };
      });
  }
  function siswaDetail(s) {
    const E = ENT.siswa;
    const tr = transkripRows(s);
    const pl = db.t.pelanggaran
        .filter((p) => p.siswa === s.id)
        .sort((a, b) => b.tgl.localeCompare(a.tgl)),
      pr = db.t.prestasi
        .filter((p) => p.siswa === s.id)
        .sort((a, b) => b.tgl.localeCompare(a.tgl));
    const ab = {};
    db.t.absensi.forEach((a) => {
      if (a.siswa === s.id) ab[a.kode] = (ab[a.kode] || 0) + 1;
    });
    const sec = (t, n) => h("h3", { style: "margin-top:4px", text: t });
    modal(
      "Ikhtisar " + s.nama,
      h(
        "div",
        { class: "stack" },
        h("p", {
          class: "small muted",
          text:
            "NIS " +
            s.nis +
            " · Kelas " +
            ((kelasById(s.kelas) || {}).nama || "—") +
            " · " +
            s.status,
        }),
        sec("Kurikulum"),
        tr.length
          ? h(
              "div",
              { class: "tbl" },
              h(
                "table",
                {},
                h(
                  "thead",
                  {},
                  h(
                    "tr",
                    {},
                    [
                      "Kelas",
                      "Mata pelajaran",
                      "Ganjil",
                      "Genap",
                      "Rata-rata",
                    ].map((x, i) =>
                      h("th", { class: i > 1 ? "num" : "", text: x }),
                    ),
                  ),
                ),
                h(
                  "tbody",
                  {},
                  tr.map((r) =>
                    h(
                      "tr",
                      {},
                      h("td", { text: r.kelas }),
                      h("td", { text: r.mp.nama }),
                      h("td", { class: "num", text: f1(r.a) }),
                      h("td", { class: "num", text: f1(r.b) }),
                      h("td", { class: "num", text: f1(r.rata) }),
                    ),
                  ),
                ),
              ),
            )
          : h("p", { class: "small muted", text: "Belum ada nilai." }),
        sec("Kesiswaan"),
        h("p", {
          class: "small",
          text: "Prestasi: " + pr.length + " · Pelanggaran: " + pl.length,
        }),
        pr.length
          ? h(
              "ul",
              { class: "small", style: "margin:0;padding-left:18px" },
              pr.slice(0, 6).map((p) =>
                h("li", {
                  text:
                    fmtDate(p.tgl) +
                    " · " +
                    p.nama +
                    (p.peringkat ? " (" + p.peringkat + ")" : ""),
                }),
              ),
            )
          : null,
        pl.length
          ? h(
              "ul",
              { class: "small", style: "margin:0;padding-left:18px" },
              pl.slice(0, 6).map((p) =>
                h("li", {
                  text:
                    fmtDate(p.tgl) +
                    " · " +
                    p.pelanggaran +
                    (p.kategori ? " (" + p.kategori + ")" : ""),
                }),
              ),
            )
          : null,
        sec("Absensi (seluruh data)"),
        h(
          "div",
          { class: "row" },
          KODE.map((k) =>
            h("span", {
              class: "pill k-" + k.k,
              title: k.l,
              text: k.k + ": " + (ab[k.k] || 0),
            }),
          ),
        ),
      ),
      { wide: true },
    );
  }
  function vIkhtisar() {
    const kl = sortedKelas();
    if (!kl.length)
      return emptyCard(
        "Belum ada kelas",
        "Tambahkan kelas dan siswa lebih dulu.",
      );
    if (UI.ik && !kl.some((k) => k.id === UI.ik)) UI.ik = "";
    const rows = ikhtisarData(UI.ik);
    const head = [
      "NIS",
      "Nama",
      "Kelas",
      "Rata-rata nilai",
      "Jumlah nilai terisi",
      "Prestasi",
      "Pelanggaran",
      "Poin pelanggaran",
    ].concat(KODE.map((k) => "Absensi " + k.k));
    const body = rows.map((r) =>
      [
        r.s.nis,
        r.s.nama,
        (kelasById(r.s.kelas) || {}).nama || "",
        r.rata == null ? "" : Math.round(r.rata * 10) / 10,
        r.nMapel,
        r.pr,
        r.pl,
        r.poin,
      ].concat(KODE.map((k) => r.ab[k.k] || 0)),
    );
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h("h2", { text: "Ikhtisar Siswa" }),
        h("button", {
          class: "btn",
          type: "button",
          text: "Ekspor",
          onclick: () =>
            exportTable("ikhtisar siswa", "ikhtisar-siswa", head, body),
        }),
      ),
      chips(
        [{ id: "", label: "Semua kelas" }].concat(
          kl.map((k) => ({ id: k.id, label: k.nama })),
        ),
        UI.ik,
        (id) => {
          UI.ik = id;
          render();
        },
      ),
      rows.length
        ? h(
            "div",
            { class: "tbl" },
            h(
              "table",
              {},
              h(
                "thead",
                {},
                h(
                  "tr",
                  {},
                  h("th", { colspan: 3, text: "Siswa" }),
                  h("th", { colspan: 2, class: "num", text: "Kurikulum" }),
                  h("th", { colspan: 3, class: "num", text: "Kesiswaan" }),
                  h("th", {
                    colspan: KODE.length,
                    class: "num",
                    text: "Absensi",
                  }),
                ),
                h(
                  "tr",
                  {},
                  [
                    "Nama",
                    "NIS",
                    "Kelas",
                    "Rata-rata",
                    "Nilai terisi",
                    "Prestasi",
                    "Pelanggaran",
                    "Poin",
                  ].map((x, i) =>
                    h("th", { class: i > 2 ? "num" : "", text: x }),
                  ),
                  KODE.map((k) => h("th", { class: "num", text: k.k })),
                ),
              ),
              h(
                "tbody",
                {},
                rows.map((r) =>
                  h(
                    "tr",
                    {},
                    h(
                      "td",
                      {},
                      h("button", {
                        class: "btn ghost sm",
                        type: "button",
                        text: r.s.nama,
                        onclick: () => siswaDetail(r.s),
                      }),
                    ),
                    h("td", { text: r.s.nis }),
                    h("td", { text: (kelasById(r.s.kelas) || {}).nama || "—" }),
                    h("td", { class: "num", text: f1(r.rata) }),
                    h("td", { class: "num", text: String(r.nMapel) }),
                    h("td", { class: "num", text: String(r.pr) }),
                    h("td", { class: "num", text: String(r.pl) }),
                    h("td", { class: "num", text: String(r.poin) }),
                    KODE.map((k) =>
                      h("td", { class: "num", text: String(r.ab[k.k] || 0) }),
                    ),
                  ),
                ),
              ),
            ),
          )
        : emptyCard("Tidak ada siswa aktif", "Pilih kelas lain."),
      h("p", {
        class: "small muted",
        text: "Rata-rata nilai adalah rata-rata nilai akhir seluruh mata pelajaran dan semester yang sudah terisi, tanpa pembobotan. Ketuk nama siswa untuk melihat rincian.",
      }),
    );
  }
  function vSiswa() {
    return featureShell(
      "siswa",
      "Siswa",
      "Data siswa per kelas dan ikhtisar bidang kurikulum dan kesiswaan.",
      [
        { id: "data", label: "Data Siswa", render: () => viewEntity("siswa") },
        { id: "ikhtisar", label: "Ikhtisar Siswa", render: vIkhtisar },
      ],
    );
  }

  /* ================= ALUMNI ================= */
  function luluskanKelas() {
    const kl = sortedKelas();
    if (!kl.length) {
      toast("Belum ada kelas.");
      return;
    }
    const s = h(
      "select",
      { id: "lk-kelas" },
      kl.map((k) =>
        h("option", {
          value: k.id,
          text:
            k.nama +
            " (" +
            db.t.siswa.filter((x) => x.kelas === k.id && x.status === "Aktif")
              .length +
            " siswa aktif)",
        }),
      ),
    );
    const ang = h("input", {
      id: "lk-ang",
      type: "number",
      step: "1",
      placeholder: "contoh: 2027",
    });
    const fill = () => {
      const k = kelasById(s.value);
      const m = k && /^\d{4}\/(\d{4})$/.exec(k.tahunAjaran || "");
      ang.value = m ? m[1] : "";
    };
    s.addEventListener("change", fill);
    fill();
    const m = modal(
      "Luluskan kelas",
      h(
        "div",
        { style: "display:flex;flex-direction:column;gap:12px" },
        h("p", {
          class: "small",
          text: "Semua siswa aktif di kelas terpilih dicatat sebagai alumni dan statusnya menjadi Lulus. Angkatan terisi dari tahun akhir tahun ajaran kelas, silakan periksa dan ubah bila perlu. Tujuan sekolah diisi kemudian di tabel alumni.",
        }),
        h("label", { class: "fld" }, h("span", { text: "Kelas" }), s),
        h(
          "label",
          { class: "fld" },
          h("span", { text: "Angkatan (tahun lulus) *" }),
          ang,
        ),
        h(
          "div",
          { class: "row end" },
          h("button", {
            class: "btn primary",
            type: "button",
            text: "Luluskan",
            onclick: async () => {
              const y = Number(ang.value);
              if (!Number.isInteger(y) || y < 1950 || y > 2100) {
                toast("Angkatan tidak valid.");
                return;
              }
              const k = kelasById(s.value);
              const sis = db.t.siswa.filter(
                (x) => x.kelas === k.id && x.status === "Aktif",
              );
              if (!sis.length) {
                toast("Tidak ada siswa aktif di kelas ini.");
                return;
              }
              if (
                !(await confirmBox(
                  "Luluskan " +
                    sis.length +
                    " siswa kelas " +
                    k.nama +
                    " sebagai angkatan " +
                    y +
                    "?",
                  "Luluskan",
                ))
              )
                return;
              let n = 0;
              sis.forEach((x) => {
                if (
                  !db.t.alumni.some(
                    (a) => a.nis && a.nis === x.nis && a.angkatan === y,
                  )
                ) {
                  const a = {
                    id: uid(),
                    nama: x.nama,
                    angkatan: y,
                    kelas: k.nama,
                  };
                  if (x.jk) a.jk = x.jk;
                  if (x.nis) a.nis = x.nis;
                  db.t.alumni.push(a);
                  n++;
                }
                x.status = "Lulus";
              });
              logAct("tambah", "alumni · luluskan " + k.nama + " · " + n);
              save();
              m.close();
              toast(n + " alumni dicatat.");
              render();
            },
          }),
        ),
      ),
    );
  }
  function vSebaran() {
    const angs = [...new Set(db.t.alumni.map((a) => a.angkatan))].sort(
      (a, b) => b - a,
    );
    if (UI.sebaran && !angs.includes(Number(UI.sebaran))) UI.sebaran = "";
    const rows = db.t.alumni.filter(
      (a) => !UI.sebaran || String(a.angkatan) === String(UI.sebaran),
    );
    if (!db.t.alumni.length)
      return emptyCard(
        "Belum ada data alumni",
        'Tambahkan alumni di tab Data Alumni atau gunakan "Luluskan kelas".',
      );
    const count = (fn) => {
      const m = new Map();
      rows.forEach((a) => {
        const raw = fn(a);
        if (!raw) return;
        const key = String(raw).trim().toLowerCase();
        const e = m.get(key) || { label: String(raw).trim(), value: 0 };
        e.value++;
        m.set(key, e);
      });
      return [...m.values()].sort(
        (x, y) => y.value - x.value || x.label.localeCompare(y.label, "id"),
      );
    };
    const tujuan = count((a) => a.tujuan),
      jenjang = count((a) => a.jenjang),
      angk = count((a) => a.angkatan),
      kota = count((a) => a.kota);
    const belum = rows.filter((a) => !a.tujuan).length;
    const head = ["Kategori", "Nilai", "Jumlah alumni"];
    const exp = [].concat(
      tujuan.map((x) => ["Tujuan", x.label, x.value]),
      jenjang.map((x) => ["Jenis tujuan", x.label, x.value]),
      angk.map((x) => ["Angkatan", x.label, x.value]),
    );
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "row", style: "justify-content:space-between" },
        h("h2", { text: "Sebaran Alumni" }),
        h("button", {
          class: "btn",
          type: "button",
          text: "Ekspor sebaran",
          onclick: () =>
            exportTable("sebaran alumni", "sebaran-alumni", head, exp),
        }),
      ),
      chips(
        [{ id: "", label: "Semua angkatan" }].concat(
          angs.map((a) => ({ id: String(a), label: String(a) })),
        ),
        String(UI.sebaran || ""),
        (id) => {
          UI.sebaran = id;
          render();
        },
      ),
      h(
        "div",
        { class: "stats" },
        h(
          "div",
          { class: "stat" },
          h("b", { text: String(rows.length) }),
          h("span", { text: "Alumni" }),
        ),
        h(
          "div",
          { class: "stat" },
          h("b", { text: String(tujuan.length) }),
          h("span", { text: "Institusi tujuan berbeda" }),
        ),
        h(
          "div",
          { class: "stat" },
          h("b", { text: String(belum) }),
          h("span", { text: "Tujuan belum diisi" }),
        ),
      ),
      h(
        "div",
        { class: "cols" },
        h(
          "div",
          { class: "card" },
          h(
            "div",
            { class: "card-h" },
            h("h3", { text: "Meneruskan ke (10 terbanyak)" }),
          ),
          bars(tujuan.slice(0, 10)),
        ),
        h(
          "div",
          { class: "card" },
          h("div", { class: "card-h" }, h("h3", { text: "Jenis tujuan" })),
          bars(jenjang, "info"),
        ),
        h(
          "div",
          { class: "card" },
          h("div", { class: "card-h" }, h("h3", { text: "Per angkatan" })),
          bars(angk.sort((a, b) => Number(b.label) - Number(a.label))),
        ),
        h(
          "div",
          { class: "card" },
          h(
            "div",
            { class: "card-h" },
            h("h3", { text: "Kota/kabupaten tujuan" }),
          ),
          bars(kota.slice(0, 10), "warn"),
        ),
      ),
    );
  }
  function vAlumni() {
    const w = canWrite(ENT.alumni);
    return featureShell(
      "alumni",
      "Alumni",
      "Data alumni per kelas dan angkatan, serta sebaran tempat melanjutkan sekolah.",
      [
        {
          id: "data",
          label: "Data Alumni",
          render: () =>
            viewEntity("alumni", {
              extra: w
                ? h("button", {
                    class: "btn",
                    type: "button",
                    text: "Luluskan kelas",
                    onclick: luluskanKelas,
                  })
                : null,
            }),
        },
        { id: "sebaran", label: "Sebaran Alumni", render: vSebaran },
      ],
    );
  }

  /* ================= EVALUASI ================= */
  function vRingkasEval() {
    const cut = new Date(Date.now() - 30 * 864e5).toLocaleDateString("sv-SE");
    const j = db.t.jurnal;
    const byG = new Map();
    j.filter((x) => x.tgl >= cut).forEach((x) => {
      const n = refLabel("guru", x.guru) || "?";
      byG.set(n, (byG.get(n) || 0) + 1);
    });
    const st = {};
    j.forEach((x) => {
      st[x.statusTemuan] = (st[x.statusTemuan] || 0) + 1;
    });
    const kons = canRead(ENT.konseling)
      ? (() => {
          const m = {};
          db.t.konseling.forEach((x) => {
            m[x.jenis] = (m[x.jenis] || 0) + 1;
          });
          return Object.keys(m).map((k) => ({ label: k, value: m[k] }));
        })()
      : null;
    return h(
      "div",
      { class: "stack" },
      h(
        "div",
        { class: "stats" },
        h(
          "div",
          { class: "stat" },
          h("b", { text: String(j.length) }),
          h("span", { text: "Jurnal tercatat" }),
        ),
        h(
          "div",
          { class: "stat" },
          h("b", { text: String(st["Terbuka"] || 0) }),
          h("span", { text: "Temuan terbuka" }),
        ),
        h(
          "div",
          { class: "stat" },
          h("b", { text: String(st["Diproses"] || 0) }),
          h("span", { text: "Temuan diproses" }),
        ),
      ),
      h(
        "div",
        { class: "cols" },
        h(
          "div",
          { class: "card" },
          h(
            "div",
            { class: "card-h" },
            h("h3", { text: "Jurnal 30 hari terakhir per pendidik" }),
          ),
          bars(
            [...byG]
              .map(([label, value]) => ({ label, value }))
              .sort((a, b) => b.value - a.value)
              .slice(0, 10),
          ),
        ),
        h(
          "div",
          { class: "card" },
          h("div", { class: "card-h" }, h("h3", { text: "Status temuan" })),
          bars([
            { label: "Terbuka", value: st["Terbuka"] || 0, tone: "bad" },
            { label: "Diproses", value: st["Diproses"] || 0, tone: "warn" },
            { label: "Selesai", value: st["Selesai"] || 0, tone: "good" },
          ]),
        ),
        kons
          ? h(
              "div",
              { class: "card" },
              h(
                "div",
                { class: "card-h" },
                h("h3", { text: "Layanan konseling (jumlah)" }),
              ),
              bars(kons, "info"),
            )
          : null,
      ),
    );
  }
  function vEvaluasi() {
    return featureShell(
      "evaluasi",
      "Evaluasi",
      "Laporan pendidik: jurnal harian, temuan permasalahan, dan konseling.",
      [
        { id: "ring", label: "Ringkasan", render: vRingkasEval },
        {
          id: "jurnal",
          label: "Jurnal Harian dan Temuan",
          render: () => viewEntity("jurnal"),
        },
        {
          id: "kons",
          label: "Konseling",
          render: () => viewEntity("konseling"),
        },
      ],
    );
  }
  /* ================= DATA CONTOH ================= */
  function loadSamples() {
    const mk = (o) => Object.assign({ id: uid(), _c: true }, o);
    const t = db.t;
    const d = today(),
      ym = d.slice(0, 7);
    const guru = [1, 2, 3, 4, 5, 6].map((i) =>
      mk({
        nama: "Guru Contoh " + i,
        status: i % 2 ? "Tetap" : "Honorer",
        jabatan: i === 1 ? "Guru mata pelajaran" : undefined,
      }),
    );
    guru.forEach((g) => {
      if (g.jabatan === undefined) delete g.jabatan;
    });
    const kelas = ["7A", "7B", "8A"].map((n, i) =>
      mk({
        nama: n,
        tingkat: n[0],
        wali: guru[i].id,
        tahunAjaran: "2026/2027",
      }),
    );
    const mp = [
      ["Matematika", "hitung"],
      ["IPA", "sains"],
      ["Bahasa Indonesia", "tulis"],
      ["Bahasa Inggris", "bahasa"],
      ["Pendidikan Agama Islam", "agama"],
    ];
    const mapel = [];
    kelas.forEach((k, ki) =>
      mp.forEach((m, i) =>
        mapel.push(
          mk({
            kelas: k.id,
            nama: m[0],
            ikon: m[1],
            guru: guru[(i + ki) % 6].id,
            jam: i < 2 ? 5 : 3,
          }),
        ),
      ),
    );
    const siswa = [];
    for (let i = 1; i <= 18; i++)
      siswa.push(
        mk({
          nis: String(90000 + i),
          nama: "Siswa Contoh " + pad2(i),
          jk: i % 2 ? "L" : "P",
          kelas: kelas[(i - 1) % 3].id,
          status: "Aktif",
        }),
      );
    t.guru.push(...guru);
    t.kelas.push(...kelas);
    t.mapel.push(...mapel);
    t.siswa.push(...siswa);
    siswa.forEach((s, i) => {
      mapel
        .filter((m) => m.kelas === s.kelas)
        .slice(0, 3)
        .forEach((m, j) =>
          t.nilai.push(
            mk({
              mapel: m.id,
              siswa: s.id,
              semester: "Ganjil",
              tugas: 70 + ((i * 3 + j * 5) % 25),
              uh: 68 + ((i * 5 + j * 3) % 28),
              pts: 65 + ((i * 7 + j) % 30),
              pas: 66 + ((i * 2 + j * 4) % 30),
            }),
          ),
        );
    });
    siswa.slice(0, 9).forEach((s, i) => {
      for (let x = 1; x <= 3; x++)
        t.absensi.push(
          mk({
            tgl: ym + "-" + pad2(x),
            siswa: s.id,
            kode: (i + x) % 7 === 0 ? "S" : (i + x) % 9 === 0 ? "A" : "H",
          }),
        );
    });
    t.pelanggaran.push(
      mk({
        tgl: d,
        siswa: siswa[4].id,
        pelanggaran: "Contoh pelanggaran",
        kategori: "Ringan",
        tindakan: "Pembinaan",
      }),
    );
    t.prestasi.push(
      mk({
        tgl: d,
        siswa: siswa[1].id,
        nama: "Contoh lomba",
        bidang: "Akademik",
        tingkat: "Sekolah",
        peringkat: "Juara 1",
      }),
    );
    t.kegiatan.push(
      mk({
        judul: "Contoh kegiatan sekolah",
        kategori: "Kegiatan Sekolah",
        mulai: ym + "-10",
      }),
      mk({ judul: "Contoh rapat guru", kategori: "Rapat", mulai: ym + "-15" }),
      mk({
        judul: "Contoh libur",
        kategori: "Hari Libur",
        mulai: ym + "-20",
        selesai: ym + "-21",
      }),
    );
    t.program.push(
      mk({
        nama: "Contoh program kerja",
        bidang: "Kurikulum",
        status: "Rencana",
      }),
    );
    const inv = [
      ["INV-001", "Meja siswa", "Perabot", 32, "Baik"],
      ["INV-002", "Kursi siswa", "Perabot", 32, "Rusak Ringan"],
      ["INV-003", "Proyektor", "Elektronik", 2, "Baik"],
      ["INV-004", "Mikroskop", "Alat Laboratorium", 10, "Rusak Berat"],
    ].map((r) =>
      mk({
        kode: r[0],
        nama: r[1],
        kategori: r[2],
        lokasi: "Contoh ruang",
        jumlah: r[3],
        kondisi: r[4],
      }),
    );
    t.inventaris.push(...inv);
    t.pinjam.push(
      mk({
        barang: inv[2].id,
        jumlah: 1,
        peminjam: "Guru Contoh 2",
        tglPinjam: d,
        status: "Dipinjam",
      }),
    );
    const rs = [
      mk({
        tgl: d,
        barang: inv[1].id,
        lokasi: "Ruang 7A",
        uraian: "Contoh: sandaran kursi longgar.",
        tingkat: "Ringan",
        status: "Dalam Perbaikan",
        riwayat: [
          { t: new Date().toISOString(), s: "Dilaporkan", c: "Laporan dibuat" },
          { t: new Date().toISOString(), s: "Dalam Perbaikan", c: "" },
        ],
      }),
      mk({
        tgl: d,
        barang: inv[3].id,
        lokasi: "Laboratorium",
        uraian: "Contoh: lensa mikroskop retak.",
        tingkat: "Berat",
        status: "Dilaporkan",
        riwayat: [
          { t: new Date().toISOString(), s: "Dilaporkan", c: "Laporan dibuat" },
        ],
      }),
    ];
    t.kerusakan.push(...rs);
    t.perbaikan.push(
      mk({
        kerusakan: rs[0].id,
        tindakan: "Mengencangkan sambungan",
        pelaksana: "Teknisi Contoh",
        mulai: d,
        persen: 60,
        status: "Dikerjakan",
      }),
    );
    t.alumni.push(
      mk({
        nama: "Alumni Contoh 1",
        angkatan: 2025,
        kelas: "9A",
        tujuan: "SMA Contoh 1",
        jenjang: "SMA",
        kota: "Kota Contoh",
      }),
      mk({
        nama: "Alumni Contoh 2",
        angkatan: 2025,
        kelas: "9A",
        tujuan: "SMA Contoh 1",
        jenjang: "SMA",
        kota: "Kota Contoh",
      }),
      mk({
        nama: "Alumni Contoh 3",
        angkatan: 2025,
        kelas: "9B",
        tujuan: "SMK Contoh 2",
        jenjang: "SMK",
        kota: "Kota Lain",
      }),
    );
    t.jurnal.push(
      mk({
        tgl: d,
        guru: guru[0].id,
        mapel: mapel[0].id,
        materi: "Contoh materi pembelajaran.",
        temuan: "Contoh: beberapa siswa belum membawa buku.",
        tindak: "Mengingatkan di kelas.",
        statusTemuan: "Terbuka",
      }),
      mk({
        tgl: d,
        guru: guru[1].id,
        mapel: mapel[1].id,
        materi: "Contoh materi lain.",
        statusTemuan: "Tidak ada temuan",
      }),
    );
    t.konseling.push(
      mk({
        tgl: d,
        siswa: siswa[4].id,
        jenis: "Belajar",
        masalah: "Contoh catatan konseling.",
        status: "Dalam proses",
        konselor: guru[2].id,
      }),
    );
    logAct("tambah", "data contoh");
    save();
  }
  function deleteSamples() {
    let n = 0;
    TABLES.forEach((k) => {
      const b = db.t[k].length;
      db.t[k] = db.t[k].filter((r) => !r._c);
      n += b - db.t[k].length;
    });
    logAct("hapus", "data contoh · " + n);
    save();
    return n;
  }

  /* ================= PENGATURAN ================= */
  function pwForm(title, withOld, onSubmit) {
    const nw = h("input", {
        id: "pw-new",
        type: "password",
        autocomplete: "new-password",
      }),
      cf = h("input", {
        id: "pw-conf",
        type: "password",
        autocomplete: "new-password",
      }),
      old = withOld
        ? h("input", {
            id: "pw-old",
            type: "password",
            autocomplete: "current-password",
          })
        : null,
      err = h("div", { class: "note bad", hidden: true });
    const form = h(
      "form",
      {
        novalidate: true,
        style: "display:flex;flex-direction:column;gap:12px",
      },
      old
        ? h(
            "label",
            { class: "fld" },
            h("span", { text: "Kata sandi saat ini" }),
            old,
          )
        : null,
      h(
        "label",
        { class: "fld" },
        h("span", { text: "Kata sandi baru (minimal 8 karakter)" }),
        nw,
      ),
      h(
        "label",
        { class: "fld" },
        h("span", { text: "Ulangi kata sandi baru" }),
        cf,
      ),
      err,
      h(
        "div",
        { class: "row end" },
        h("button", { class: "btn primary", type: "submit", text: "Simpan" }),
      ),
    );
    const fail = (t) => {
      err.textContent = t;
      err.hidden = false;
    };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      err.hidden = true;
      if (nw.value.length < 8) return fail("Kata sandi minimal 8 karakter.");
      if (nw.value !== cf.value)
        return fail("Pengulangan kata sandi tidak sama.");
      try {
        await onSubmit(nw.value, old ? old.value : null, fail, m);
      } catch (e) {
        fail("Terjadi kesalahan. Coba lagi.");
      }
    });
    const m = modal(title, form);
    return m;
  }
  function userForm() {
    const nama = h("input", { id: "u-nama", type: "text" }),
      un = h("input", { id: "u-un", type: "text", autocomplete: "off" }),
      pw = h("input", {
        id: "u-pw",
        type: "password",
        autocomplete: "new-password",
      }),
      role = h(
        "select",
        { id: "u-role" },
        Object.keys(ROLES).map((r) =>
          h("option", { value: r, text: ROLES[r] }),
        ),
      ),
      err = h("div", { class: "note bad", hidden: true });
    const form = h(
      "form",
      {
        novalidate: true,
        style: "display:flex;flex-direction:column;gap:12px",
      },
      h("label", { class: "fld" }, h("span", { text: "Nama lengkap" }), nama),
      h(
        "label",
        { class: "fld" },
        h("span", {
          text: "Nama pengguna (huruf kecil, angka, titik, garis bawah)",
        }),
        un,
      ),
      h("label", { class: "fld" }, h("span", { text: "Peran" }), role),
      h(
        "label",
        { class: "fld" },
        h("span", { text: "Kata sandi awal (minimal 8 karakter)" }),
        pw,
      ),
      err,
      h(
        "div",
        { class: "row end" },
        h("button", {
          class: "btn primary",
          type: "submit",
          text: "Tambah pengguna",
        }),
      ),
    );
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      err.hidden = true;
      const u = un.value.trim().toLowerCase();
      const bad = !nama.value.trim()
        ? "Nama wajib diisi."
        : !/^[a-z0-9._]{3,30}$/.test(u)
          ? "Nama pengguna 3-30 karakter: huruf kecil, angka, titik, garis bawah."
          : db.users.some((x) => x.username === u)
            ? "Nama pengguna sudah dipakai."
            : pw.value.length < 8
              ? "Kata sandi minimal 8 karakter."
              : "";
      if (bad) {
        err.textContent = bad;
        err.hidden = false;
        return;
      }
      const hp = await hashPw(pw.value);
      db.users.push({
        id: uid(),
        username: u,
        nama: nama.value.trim().slice(0, 100),
        role: role.value,
        salt: hp.salt,
        hash: hp.hash,
      });
      logAct("tambah", "pengguna · " + u);
      save();
      m.close();
      toast("Pengguna ditambahkan.");
      render();
    });
    const m = modal("Tambah pengguna", form);
  }
  function validateBackup(inc) {
    if (!inc || typeof inc !== "object" || !inc.t || typeof inc.t !== "object")
      throw new Error("Format cadangan tidak dikenali.");
    if (inc.v !== 2)
      throw new Error(
        "Cadangan ini dari versi aplikasi yang lebih lama dan tidak bisa dipulihkan.",
      );
    if (
      !SHARED &&
      (!Array.isArray(inc.users) ||
        !inc.users.some(
          (u) => u && u.role === "admin" && u.username && u.salt && u.hash,
        ))
    )
      throw new Error("Cadangan tidak memuat akun administrator.");
    const n = normalize(inc);
    const old = db;
    db = n;
    const problems = [];
    let total = 0;
    try {
      Object.values(ENT).forEach((E) => {
        n.t[E.key].forEach((r, i) => {
          total++;
          if (typeof r.id !== "string") {
            problems.push(E.title + " #" + (i + 1) + ": tanpa id");
            return;
          }
          const e = validateRec(E, Object.assign({}, r), r.id, true);
          const k = Object.keys(e);
          if (k.length)
            problems.push(
              E.title +
                " #" +
                (i + 1) +
                ": " +
                k
                  .map(
                    (x) => (fieldOf(E, x) || { label: x }).label + " " + e[x],
                  )
                  .join("; "),
            );
        });
      });
    } finally {
      db = old;
    }
    if (problems.length)
      throw new Error(
        problems.length +
          " data tidak valid. Contoh: " +
          problems.slice(0, 3).join(" | "),
      );
    return { n, total };
  }
  function vPengaturan() {
    const admin = session.role === "admin";
    const wrap = h(
      "div",
      { class: "wrap" },
      h(
        "div",
        { class: "page-h" },
        h(
          "div",
          {},
          h("h1", { text: "Pengaturan" }),
          h("p", { text: "Akun, cadangan data, dan keamanan." }),
        ),
      ),
    );
    wrap.append(
      h(
        "div",
        { class: "card" },
        h("div", { class: "card-h" }, h("h2", { text: "Akun saya" })),
        h("p", {
          text: SHARED
            ? session.nama + " · " + ROLES[session.role]
            : session.nama +
              " · " +
              ROLES[session.role] +
              " · " +
              session.username,
        }),
        SHARED
          ? h("p", {
              class: "small muted",
              text: "Anda masuk lewat akun Claude Anda. Kata sandi dikelola oleh Claude, bukan oleh aplikasi ini.",
            })
          : h(
              "div",
              { class: "row", style: "margin-top:12px" },
              h("button", {
                class: "btn",
                type: "button",
                text: "Ubah kata sandi",
                onclick: () =>
                  pwForm("Ubah kata sandi", true, async (nw, old, fail, m) => {
                    const u = db.users.find((x) => x.id === session.id);
                    const c = await hashPw(old, u.salt);
                    if (c.hash !== u.hash)
                      return fail("Kata sandi saat ini salah.");
                    const hp = await hashPw(nw);
                    u.salt = hp.salt;
                    u.hash = hp.hash;
                    logAct("ubah", "kata sandi sendiri");
                    save();
                    m.close();
                    toast("Kata sandi diubah.");
                  }),
              }),
            ),
      ),
    );
    if (admin) {
      if (SHARED) wrap.append(sharedUsersCard());
      else {
        const tb = h("tbody");
        db.users.forEach((u) =>
          tb.append(
            h(
              "tr",
              {},
              h("td", { text: u.nama }),
              h("td", { text: u.username }),
              h("td", { text: ROLES[u.role] || u.role }),
              h(
                "td",
                { class: "act" },
                h("button", {
                  class: "btn sm",
                  type: "button",
                  text: "Atur ulang sandi",
                  onclick: () =>
                    pwForm(
                      "Atur ulang sandi " + u.username,
                      false,
                      async (nw, _o, fail, m) => {
                        const hp = await hashPw(nw);
                        u.salt = hp.salt;
                        u.hash = hp.hash;
                        logAct("ubah", "sandi pengguna · " + u.username);
                        save();
                        m.close();
                        toast("Kata sandi diatur ulang.");
                      },
                    ),
                }),
                " ",
                h("button", {
                  class: "btn sm",
                  type: "button",
                  text: "Hapus",
                  onclick: async () => {
                    if (u.id === session.id) {
                      toast("Akun yang sedang dipakai tidak bisa dihapus.");
                      return;
                    }
                    if (
                      u.role === "admin" &&
                      db.users.filter((x) => x.role === "admin").length < 2
                    ) {
                      toast("Harus ada minimal satu administrator.");
                      return;
                    }
                    if (
                      await confirmBox(
                        "Hapus pengguna " + u.username + "?",
                        "Hapus",
                        true,
                      )
                    ) {
                      db.users = db.users.filter((x) => x.id !== u.id);
                      logAct("hapus", "pengguna · " + u.username);
                      save();
                      render();
                    }
                  },
                }),
              ),
            ),
          ),
        );
        wrap.append(
          h(
            "div",
            { class: "card" },
            h(
              "div",
              { class: "card-h" },
              h("h2", { text: "Pengguna dan peran" }),
              h("button", {
                class: "btn primary",
                type: "button",
                text: "Tambah pengguna",
                onclick: userForm,
              }),
            ),
            h(
              "div",
              { class: "tbl" },
              h(
                "table",
                {},
                h(
                  "thead",
                  {},
                  h(
                    "tr",
                    {},
                    ["Nama", "Pengguna", "Peran", ""].map((x) =>
                      h("th", { text: x }),
                    ),
                  ),
                ),
                tb,
              ),
            ),
            h("p", {
              class: "small muted",
              style: "margin-top:10px",
              text: "Setiap bidang hanya mengubah data bidangnya (Kurikulum, Kesiswaan, Sarana Prasarana). Guru dapat mengisi nilai, absensi, jurnal, konseling, dan laporan kerusakan. Administrator dapat mengubah semuanya. Konseling hanya dapat dibuka oleh Administrator, Kesiswaan, dan Guru.",
            }),
          ),
        );
      }
      const file = h("input", {
          type: "file",
          id: "restore-file",
          accept: ".json,application/json",
        }),
        res = h("div");
      file.addEventListener("change", async () => {
        res.textContent = "";
        const f = file.files && file.files[0];
        if (!f) return;
        try {
          const inc = JSON.parse(await readTextFile(f, 20 * 1048576));
          const { n, total } = validateBackup(inc);
          res.append(
            h(
              "div",
              { class: "note" },
              h("p", {
                text:
                  "Cadangan valid: " +
                  total +
                  " data dan " +
                  n.users.length +
                  " akun. Memulihkan akan mengganti SEMUA data saat ini" +
                  (SHARED
                    ? " untuk semua guru (akun dan peran tidak berubah)."
                    : " dan akun, lalu Anda perlu masuk kembali.") +
                  "",
              }),
              h(
                "div",
                { class: "row", style: "margin-top:10px" },
                h("button", {
                  class: "btn danger",
                  type: "button",
                  text: "Pulihkan cadangan",
                  onclick: async () => {
                    if (
                      await confirmBox(
                        "Semua data dan akun saat ini akan diganti oleh cadangan. Lanjutkan?",
                        "Pulihkan",
                        true,
                      )
                    ) {
                      if (SHARED) {
                        db.t = n.t;
                        save();
                        toast(
                          "Cadangan dipulihkan dan sedang disimpan ke data bersama.",
                        );
                        render();
                      } else {
                        db = n;
                        logAct("impor", "pemulihan cadangan");
                        save();
                        logout("Cadangan dipulihkan. Silakan masuk kembali.");
                      }
                    }
                  },
                }),
              ),
            ),
          );
        } catch (e) {
          res.append(
            h("div", {
              class: "note bad",
              text:
                e && e.message
                  ? e.message
                  : "Berkas cadangan tidak dapat dibaca.",
            }),
          );
        }
      });
      wrap.append(
        h(
          "div",
          { class: "card" },
          h(
            "div",
            { class: "card-h" },
            h("h2", { text: "Cadangan dan pemulihan" }),
          ),
          h("p", {
            class: "small muted",
            text: "Cadangan memuat seluruh data dan akun (kata sandi dalam bentuk hash). Simpan berkas di tempat aman.",
          }),
          h(
            "div",
            { class: "row", style: "margin:12px 0" },
            h("button", {
              class: "btn primary",
              type: "button",
              text: "Unduh cadangan (JSON)",
              onclick: async () => {
                logAct("ekspor", "cadangan lengkap");
                save();
                await saveFile(
                  "cadangan-smp-it-al-huda-" + today() + ".json",
                  JSON.stringify(
                    SHARED
                      ? { v: 2, shared: true, users: [], log: [], t: db.t }
                      : db,
                  ),
                );
              },
            }),
          ),
          h(
            "label",
            { class: "fld" },
            h("span", { text: "Pulihkan dari berkas cadangan" }),
            file,
          ),
          res,
        ),
      );
      const hasEx = TABLES.some((k) => db.t[k].some((r) => r._c));
      wrap.append(
        h(
          "div",
          { class: "card" },
          h(
            "div",
            { class: "card-h" },
            h("h2", { text: "Data contoh dan pengosongan" }),
          ),
          h(
            "div",
            { class: "row" },
            h("button", {
              class: "btn",
              type: "button",
              text: "Muat data contoh",
              onclick: () => {
                loadSamples();
                toast("Data contoh dimuat.");
                render();
              },
            }),
            h("button", {
              class: "btn",
              type: "button",
              text: "Hapus data contoh",
              disabled: !hasEx,
              onclick: async () => {
                if (
                  await confirmBox(
                    'Hapus semua data bertanda "contoh"? Data Anda sendiri tidak ikut terhapus.',
                    "Hapus contoh",
                    true,
                  )
                ) {
                  const n = deleteSamples();
                  toast(n + " data contoh dihapus.");
                  render();
                }
              },
            }),
            h("button", {
              class: "btn danger",
              type: "button",
              text: "Hapus semua data",
              onclick: () => {
                const inp = h("input", {
                    id: "wipe-in",
                    type: "text",
                    autocomplete: "off",
                    placeholder: "Ketik HAPUS",
                  }),
                  go = h("button", {
                    class: "btn danger",
                    type: "button",
                    text: "Hapus semua",
                    disabled: true,
                  });
                inp.addEventListener("input", () => {
                  go.disabled = inp.value.trim() !== "HAPUS";
                });
                const m = modal(
                  "Hapus semua data",
                  h(
                    "div",
                    { style: "display:flex;flex-direction:column;gap:12px" },
                    h("p", {
                      text:
                        "Seluruh data aplikasi akan dihapus permanen. Akun pengguna tetap ada." +
                        (SHARED
                          ? " Data ini dipakai bersama semua guru dan hilang untuk semuanya."
                          : "") +
                        " Unduh cadangan lebih dulu.",
                    }),
                    inp,
                    h("div", { class: "row end" }, go),
                  ),
                );
                go.addEventListener("click", () => {
                  TABLES.forEach((k) => (db.t[k] = []));
                  logAct("hapus", "seluruh data");
                  save();
                  m.close();
                  toast("Semua data dihapus.");
                  render();
                });
              },
            }),
          ),
        ),
      );
      const lg = db.log.slice(-40).reverse();
      if (!SHARED)
        wrap.append(
          h(
            "div",
            { class: "card" },
            h(
              "div",
              { class: "card-h" },
              h("h2", { text: "Riwayat aktivitas" }),
              h("span", { class: "small muted", text: "40 terakhir" }),
            ),
            lg.length
              ? h(
                  "div",
                  { class: "tbl" },
                  h(
                    "table",
                    {},
                    h(
                      "thead",
                      {},
                      h(
                        "tr",
                        {},
                        ["Waktu", "Pengguna", "Aksi", "Rincian"].map((x) =>
                          h("th", { text: x }),
                        ),
                      ),
                    ),
                    h(
                      "tbody",
                      {},
                      lg.map((l) =>
                        h(
                          "tr",
                          {},
                          h("td", {
                            text: new Date(l.t).toLocaleString("id-ID", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }),
                          }),
                          h("td", { text: l.u }),
                          h("td", { text: l.a }),
                          h("td", { text: l.d }),
                        ),
                      ),
                    ),
                  ),
                )
              : h("div", { class: "empty", text: "Belum ada aktivitas." }),
          ),
        );
    }
    wrap.append(
      h(
        "div",
        { class: "card" },
        h("div", { class: "card-h" }, h("h2", { text: "Catatan keamanan" })),
        h("p", {
          class: "small",
          text: SHARED
            ? "Masuk memakai akun Claude. Data disimpan di penyimpanan bersama artefak ini, sehingga semua guru melihat data yang sama dan perubahan muncul otomatis. Setiap guru hanya bisa memakai aplikasi setelah pemilik membagikannya dengan akses Contributor dan administrator menyetujui perannya. Pembatasan peran (bidang, guru) dijalankan oleh aplikasi di peramban untuk mencegah salah ubah. Itu bukan penjaga tingkat server: orang yang diberi akses Editor atau Contributor lewat Claude secara teknis dapat membaca atau mengubah penyimpanan bersama. Karena itu bagikan hanya kepada guru dan staf yang berhak, dan beri akses Editor hanya kepada administrator."
            : "Kata sandi disimpan sebagai hash (PBKDF2 dengan salt acak), sesi berakhir setelah 15 menit tanpa aktivitas, semua isian divalidasi, dan teks pengguna tidak pernah dimasukkan sebagai HTML. Batasannya: mode ini berjalan di peramban dan datanya tersimpan di perangkat ini saja.",
        }),
      ),
    );
    wrap.append(
      h(
        "div",
        { class: "card" },
        h(
          "div",
          { class: "card-h" },
          h("h2", { text: "Usulan fitur berikutnya" }),
        ),
        h("p", {
          class: "small muted",
          text: "Disusun dari fitur yang umum ada pada aplikasi manajemen sekolah di Indonesia dan e-Rapor SMP versi 2025. Belum dibuat di aplikasi ini.",
        }),
        h(
          "ul",
          {
            class: "small",
            style:
              "margin:10px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:4px",
          },
          [
            "Penerimaan siswa baru (PPDB) online",
            "Keuangan: tagihan dan pembayaran SPP",
            "Perpustakaan: katalog dan peminjaman buku",
            "Cetak rapor (aplikasi ini tidak terhubung ke Dapodik atau e-Rapor)",
            "Pengumuman dan notifikasi untuk orang tua",
            "Label QR pada barang inventaris",
            "Izin keluar atau pulang siswa",
          ].map((x) => h("li", { text: x })),
        ),
      ),
    );
    return wrap;
  }

  /* ================= LOGIN ================= */
  let fails = 0,
    lockUntil = 0;
  function renderAuth() {
    if (SHARED) return renderGate();
    const setup = db.users.length === 0,
      root = $("#app");
    root.textContent = "";
    if (!(window.crypto && crypto.subtle)) {
      root.append(
        h(
          "div",
          { class: "auth gut" },
          h(
            "div",
            { class: "card" },
            h("h1", { text: "SMP IT Al Huda" }),
            h("div", {
              class: "note bad",
              text: "Peramban ini tidak mendukung fitur keamanan yang dibutuhkan untuk kata sandi. Buka aplikasi di peramban yang lebih baru.",
            }),
          ),
        ),
      );
      return;
    }
    const nama = setup
        ? h("input", { id: "a-nama", type: "text", autocomplete: "name" })
        : null,
      un = h("input", {
        id: "a-un",
        type: "text",
        autocomplete: "username",
        autocapitalize: "none",
      }),
      pw = h("input", {
        id: "a-pw",
        type: "password",
        autocomplete: setup ? "new-password" : "current-password",
      }),
      cf = setup
        ? h("input", {
            id: "a-cf",
            type: "password",
            autocomplete: "new-password",
          })
        : null;
    const err = h("div", { class: "note bad", hidden: true }),
      btn = h("button", {
        class: "btn primary",
        type: "submit",
        text: setup ? "Buat akun administrator" : "Masuk",
      });
    const form = h(
      "form",
      {
        novalidate: true,
        style: "display:flex;flex-direction:column;gap:12px",
      },
      setup
        ? h(
            "label",
            { class: "fld" },
            h("span", { text: "Nama lengkap" }),
            nama,
          )
        : null,
      h("label", { class: "fld" }, h("span", { text: "Nama pengguna" }), un),
      h(
        "label",
        { class: "fld" },
        h("span", {
          text: setup ? "Kata sandi (minimal 8 karakter)" : "Kata sandi",
        }),
        pw,
      ),
      setup
        ? h(
            "label",
            { class: "fld" },
            h("span", { text: "Ulangi kata sandi" }),
            cf,
          )
        : null,
      err,
      btn,
    );
    const fail = (m) => {
      err.textContent = m;
      err.hidden = false;
      btn.disabled = false;
    };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      err.hidden = true;
      btn.disabled = true;
      const u = un.value.trim().toLowerCase();
      try {
        if (setup) {
          if (!nama.value.trim()) return fail("Nama wajib diisi.");
          if (!/^[a-z0-9._]{3,30}$/.test(u))
            return fail(
              "Nama pengguna 3-30 karakter: huruf kecil, angka, titik, garis bawah.",
            );
          if (pw.value.length < 8)
            return fail("Kata sandi minimal 8 karakter.");
          if (pw.value !== cf.value)
            return fail("Pengulangan kata sandi tidak sama.");
          const hp = await hashPw(pw.value),
            usr = {
              id: uid(),
              username: u,
              nama: nama.value.trim().slice(0, 100),
              role: "admin",
              salt: hp.salt,
              hash: hp.hash,
            };
          db.users.push(usr);
          session = { id: usr.id, username: u, nama: usr.nama, role: "admin" };
          logAct("masuk", "akun pertama dibuat");
          save();
          location.hash = "#beranda";
          resetIdle();
          render();
        } else {
          if (Date.now() < lockUntil)
            return fail(
              "Terlalu banyak percobaan. Coba lagi dalam " +
                Math.ceil((lockUntil - Date.now()) / 1000) +
                " detik.",
            );
          const usr = db.users.find((x) => x.username === u),
            hp = await hashPw(pw.value, usr ? usr.salt : null);
          if (!usr || hp.hash !== usr.hash) {
            fails++;
            if (fails >= 5) {
              lockUntil = Date.now() + 30000;
              fails = 0;
            }
            return fail("Nama pengguna atau kata sandi salah.");
          }
          fails = 0;
          session = {
            id: usr.id,
            username: usr.username,
            nama: usr.nama,
            role: usr.role,
          };
          logAct("masuk", "");
          save();
          resetIdle();
          render();
        }
      } catch (e) {
        fail("Terjadi kesalahan. Coba lagi.");
      }
    });
    root.append(
      h(
        "div",
        { class: "auth gut" },
        h(
          "div",
          { class: "card" },
          h(
            "div",
            { class: "brand" },
            logoSVG(),
            h(
              "div",
              {},
              h("b", { text: "SMP IT Al Huda" }),
              h("span", { text: "Sistem Informasi Akademik Sekolah" }),
            ),
          ),
          h("h2", { text: setup ? "Buat akun administrator" : "Masuk" }),
          setup
            ? h("p", {
                class: "small muted",
                text: "Akun pertama menjadi administrator. Data dan akun tersimpan di peramban perangkat ini.",
              })
            : null,
          form,
        ),
      ),
    );
    const f = root.querySelector("input");
    if (f) f.focus();
  }

  /* ================= KERANGKA ================= */
  const NAV = [["beranda", "Beranda", vBeranda]].concat(
    FEATURES.map((f) => [f.id, f.title, null]),
    [["pengaturan", "Pengaturan", vPengaturan]],
  );
  const VIEWS = {
    beranda: vBeranda,
    program: vProgram,
    kurikulum: vKurikulum,
    kesiswaan: vKesiswaan,
    absensi: vAbsensi,
    sarpras: vSarpras,
    pendidik: vPendidik,
    siswa: vSiswa,
    alumni: vAlumni,
    evaluasi: vEvaluasi,
    pengaturan: vPengaturan,
  };
  let lastRoute = "";
  function currentRoute() {
    const r = (location.hash || "").replace("#", "");
    return VIEWS[r] ? r : "beranda";
  }
  function render() {
    const root = $("#app");
    const y = window.scrollY;
    root.textContent = "";
    if (!session) {
      renderAuth();
      return;
    }
    const route = currentRoute();
    const nav = h(
      "nav",
      { class: "nav gut", "aria-label": "Menu utama" },
      NAV.map((i) =>
        h("a", {
          href: "#" + i[0],
          text: i[1],
          "aria-current": i[0] === route ? "page" : null,
        }),
      ),
    );
    const main = h("main", { class: "gut", id: "main" });
    let view;
    try {
      view = VIEWS[route]();
    } catch (e) {
      console.error(e);
      view = h("div", {
        class: "note bad",
        text: "Terjadi kesalahan saat menampilkan halaman ini. Muat ulang halaman, dan unduh cadangan bila perlu.",
      });
    }
    main.append(view);
    root.append(
      h(
        "header",
        { class: "top" },
        h(
          "div",
          { class: "top-in gut" },
          h(
            "div",
            { class: "brand" },
            logoSVG(),
            h(
              "div",
              {},
              h("b", { text: "SMP IT Al Huda" }),
              h("span", { text: "Sistem Informasi Akademik Sekolah" }),
            ),
          ),
          h(
            "div",
            { class: "who" },
            h(
              "div",
              {},
              h("b", { text: session.nama }),
              h("small", { text: ROLES[session.role] }),
            ),
            SHARED
              ? h("span", {
                  class: "syncst" + (SYNC.bad ? " bad" : ""),
                  id: "syncst",
                  role: "status",
                  text: SYNC.text,
                })
              : h("button", {
                  class: "btn sm",
                  type: "button",
                  text: "Keluar",
                  onclick: () => logout(),
                }),
          ),
        ),
      ),
      h("div", { class: "layout" }, nav, main),
    );
    const act = nav.querySelector('[aria-current="page"]');
    if (act && act.scrollIntoView)
      try {
        act.scrollIntoView({ block: "nearest", inline: "center" });
      } catch (e) {}
    if (route === lastRoute) window.scrollTo(0, y);
    lastRoute = route;
  }
  window.addEventListener("hashchange", () => {
    if (session) {
      UI.mapelOpen = "";
      render();
      window.scrollTo(0, 0);
    }
  });

  /* ================= BERBAGI: banyak pengguna (db + user dari Claude) ================= */
  const SYNC = { text: "", bad: false };
  let CL = null,
    UAPI = null,
    MYID = null,
    MYNAME = "",
    IS_OWNER = false,
    CAN_EDIT = false;
  let ROLEDOCS = {},
    REQS = {},
    NAMES = {},
    MYREQ = false,
    usersReady = false,
    dataStarted = false,
    shadow = {},
    flushT = null,
    flushing = false,
    again = false,
    firstLeft = null,
    gateMsg = "",
    renderT = null,
    dataTimer = null;
  const okId = (s) =>
    String(s)
      .replace(/[^\w-]/g, "_")
      .slice(0, 120) || "x";
  function setStatus(t, bad) {
    SYNC.text = t;
    SYNC.bad = !!bad;
    const e = document.getElementById("syncst");
    if (e) {
      e.textContent = t;
      e.className = "syncst" + (bad ? " bad" : "");
    }
  }
  function recDocs(k) {
    const m = new Map();
    if (k === "absensi") {
      db.t.absensi.forEach((r) => {
        const b = String(r.tgl).slice(0, 7),
          id = okId(r.siswa) + "_" + b;
        let d = m.get(id);
        if (!d) {
          d = { siswa: r.siswa, bln: b, r: [] };
          m.set(id, d);
        }
        const c = Object.assign({}, r);
        delete c.siswa;
        d.r.push(c);
      });
    } else db.t[k].forEach((r) => m.set(okId(r.id), r));
    return m;
  }
  function queueFlush(ms) {
    if (!SHARED || !dataStarted) return;
    setStatus("Menyimpan…");
    clearTimeout(flushT);
    flushT = setTimeout(flush, ms);
  }
  async function flush() {
    if (!SHARED) return;
    if (flushing) {
      again = true;
      return;
    }
    flushing = true;
    let fail = null;
    try {
      for (const k of TABLES) {
        const cur = recDocs(k),
          sh = shadow[k] || (shadow[k] = new Map()),
          col = CL.collection("t_" + k),
          jobs = [];
        cur.forEach((d, id) => {
          const s = JSON.stringify(d);
          if (sh.get(id) !== s) jobs.push([id, s, 1]);
        });
        sh.forEach((_s, id) => {
          if (!cur.has(id)) jobs.push([id, null, 0]);
        });
        for (let i = 0; i < jobs.length; i += 8) {
          await Promise.all(
            jobs.slice(i, i + 8).map(async ([id, s, set]) => {
              try {
                if (set) {
                  await col.doc(id).set(JSON.parse(s));
                  sh.set(id, s);
                } else {
                  await col.doc(id).delete();
                  sh.delete(id);
                }
              } catch (e) {
                fail = e;
              }
            }),
          );
          if (fail) break;
        }
        if (fail) break;
      }
    } catch (e) {
      fail = e;
    }
    flushing = false;
    if (fail) {
      console.error(fail);
      setStatus(
        "Gagal menyimpan" +
          (fail.code === "not_granted"
            ? " (tidak ada izin menulis)"
            : fail.code === "resource_exhausted" ||
                fail.code === "quota_exceeded"
              ? " (kuota penuh)"
              : "") +
          ". Coba lagi.",
        true,
      );
      if (fail.code === "unavailable") {
        clearTimeout(flushT);
        flushT = setTimeout(flush, 5000);
      }
      return;
    }
    if (again) {
      again = false;
      flush();
      return;
    }
    setStatus("Tersimpan");
  }
  function localDocStr(k, id) {
    if (k === "absensi") {
      const m = recDocs(k);
      return m.has(id) ? JSON.stringify(m.get(id)) : undefined;
    }
    const r = db.t[k].find((x) => okId(x.id) === id);
    return r ? JSON.stringify(r) : undefined;
  }
  function applyDoc(k, id, d) {
    // d null = dihapus
    if (k === "absensi") {
      const bln = d ? d.bln : id.split("_").pop(),
        sis = d ? d.siswa : null;
      db.t.absensi = db.t.absensi.filter(
        (r) => !(okId(r.siswa) + "_" + String(r.tgl).slice(0, 7) === id),
      );
      if (d && Array.isArray(d.r))
        d.r.forEach((r) => {
          if (r && typeof r === "object")
            db.t.absensi.push(Object.assign({}, r, { siswa: sis }));
        });
    } else {
      const i = db.t[k].findIndex((x) => okId(x.id) === id);
      if (d && typeof d === "object") {
        if (i >= 0) db.t[k][i] = d;
        else db.t[k].push(d);
      } else if (i >= 0) db.t[k].splice(i, 1);
    }
  }
  function onTable(k, snap) {
    const sh = shadow[k] || (shadow[k] = new Map());
    let changed = false;
    if (firstLeft && firstLeft.has(k)) {
      const docs = snap.docs;
      const arr = [];
      sh.clear();
      if (k === "absensi") {
        db.t.absensi = [];
        docs.forEach((d) => {
          const x = d.data() || {};
          sh.set(d.id, JSON.stringify(x));
          if (Array.isArray(x.r))
            x.r.forEach((r) => {
              if (r && typeof r === "object")
                db.t.absensi.push(Object.assign({}, r, { siswa: x.siswa }));
            });
        });
      } else {
        docs.forEach((d) => {
          const x = d.data();
          if (x && typeof x === "object") {
            sh.set(d.id, JSON.stringify(x));
            arr.push(x);
          }
        });
        db.t[k] = arr;
      }
      firstLeft.delete(k);
      changed = true;
      if (!firstLeft.size) {
        clearTimeout(dataTimer);
        gateMsg = "";
        setStatus("Tersimpan");
      }
    } else {
      snap.docChanges().forEach((c) => {
        const id = c.doc.id,
          rem = c.type === "removed",
          x = rem ? null : c.doc.data(),
          s = rem ? undefined : JSON.stringify(x);
        if (sh.get(id) === s) return; // gema dari tulisan sendiri
        const pend = localDocStr(k, id) !== sh.get(id); // ada perubahan lokal yang belum tersimpan: milik lokal menang
        if (pend) return;
        if (rem) sh.delete(id);
        else sh.set(id, s);
        applyDoc(k, id, x);
        changed = true;
      });
    }
    if (changed) softRender();
  }
  function softRender() {
    clearTimeout(renderT);
    renderT = setTimeout(function tryR() {
      if (!session && !SHARED) return;
      const typing =
        document.activeElement &&
        /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if (document.querySelector(".ov") || typing || pendingLocal()) {
        renderT = setTimeout(tryR, 1500);
        return;
      }
      render();
    }, 400);
  }
  function pendingLocal() {
    return flushing || (flushT && false);
  }
  function startData() {
    if (dataStarted) return;
    dataStarted = true;
    firstLeft = new Set(TABLES);
    dataTimer = setTimeout(() => {
      if (firstLeft && firstLeft.size) {
        firstLeft.forEach((k) => {
          shadow[k] = shadow[k] || new Map();
        });
        firstLeft = new Set();
        gateMsg =
          "Sebagian data belum terbaca. Muat ulang halaman bila ada yang kurang.";
        render();
      }
    }, 10000);
    TABLES.forEach((k) => {
      CL.collection("t_" + k).onSnapshot(
        (s) => {
          onTable(k, s);
          if (firstLeft && !firstLeft.size && !window.__shownApp) {
            window.__shownApp = 1;
            render();
          }
        },
        (e) => {
          console.error(e);
          setStatus("Tidak dapat membaca data " + k, true);
        },
      );
    });
    setStatus("Memuat data…");
  }
  function myRole() {
    if (IS_OWNER || CAN_EDIT) return "admin";
    const r = ROLEDOCS[MYID];
    return r && ROLES[r] ? r : null;
  }
  async function refreshNames() {
    const ids = [
      ...new Set(Object.keys(ROLEDOCS).concat(Object.keys(REQS), [MYID])),
    ].filter(Boolean);
    try {
      const ps = await UAPI.profiles(ids);
      ids.forEach((i) => {
        NAMES[i] = (ps[i] && ps[i].name) || "";
      });
    } catch (e) {}
    if (session && currentRoute() === "pengaturan") softRender();
  }
  function evalSession() {
    const role = myRole();
    if (role) {
      const was = session && session.role;
      session = {
        id: MYID,
        username: MYNAME,
        nama: MYNAME || "Pengguna",
        role,
      };
      if ((IS_OWNER || CAN_EDIT) && usersReady && !ROLEDOCS[MYID])
        CL.doc("users/" + MYID)
          .set({ role: "admin", t: new Date().toISOString() })
          .catch(() => {});
      if (!dataStarted) {
        startData();
        render();
      } else if (was !== role) render();
    } else {
      if (session) {
        session = null;
      }
      render();
    }
  }
  function renderGate() {
    const root = $("#app");
    root.textContent = "";
    const brand = h(
      "div",
      { class: "brand" },
      logoSVG(),
      h(
        "div",
        {},
        h("b", { text: "SMP IT Al Huda" }),
        h("span", { text: "Sistem Informasi Akademik Sekolah" }),
      ),
    );
    let body;
    if (!MYID)
      body = [
        h("h2", { text: "Masuk diperlukan" }),
        h("p", {
          class: "small",
          text: "Aplikasi ini dipakai bersama oleh guru dan staf. Buka tautan aplikasi sambil masuk ke akun Claude Anda. Bila tetap tidak bisa, minta pemilik aplikasi membagikannya kepada Anda dengan akses Contributor.",
        }),
      ];
    else if (!usersReady || (myRole() && firstLeft && firstLeft.size))
      body = [
        h("h2", { text: "Memuat data…" }),
        h("p", {
          class: "small muted",
          text: gateMsg || "Menyambungkan ke data sekolah.",
        }),
      ];
    else if (!myRole()) {
      body = [
        h("h2", { text: "Akses belum diberikan" }),
        h("p", {
          class: "small",
          text:
            "Halo" +
            (MYNAME ? ", " + MYNAME : "") +
            ". Email akun Anda harus sama dengan email pada profil Pendidik. Pastikan profil tersebut sudah ada, lalu kirim permintaan akses agar administrator sekolah dapat memilihkan peran Anda (misalnya Guru). Halaman ini terbuka otomatis setelah disetujui.",
        }),
        MYREQ
          ? h("div", {
              class: "note",
              text: "Permintaan sudah terkirim. Menunggu persetujuan administrator.",
            })
          : h("button", {
              class: "btn primary",
              type: "button",
              text: "Minta akses",
              onclick: async () => {
                try {
                  await CL.doc("permintaan/" + MYID).set({
                    t: new Date().toISOString(),
                  });
                  MYREQ = true;
                  render();
                } catch (e) {
                  toast(
                    "Permintaan gagal dikirim. Pastikan Anda memiliki akses Contributor dan coba lagi.",
                  );
                }
              },
            }),
      ];
    } else body = [h("h2", { text: "Memuat data…" })];
    root.append(
      h(
        "div",
        { class: "auth gut" },
        h("div", { class: "card" }, brand, ...body),
      ),
    );
  }
  function sharedUsersCard() {
    const tbR = h("tbody"),
      tb = h("tbody");
    const nm = (id) => NAMES[id] || "Pengguna (" + id.slice(0, 6) + ")";
    Object.keys(REQS)
      .filter((id) => !ROLEDOCS[id])
      .forEach((id) => {
        const sel = h(
          "select",
          { "aria-label": "Peran untuk " + nm(id) },
          Object.keys(ROLES)
            .filter((r) => r !== "admin")
            .concat(["admin"])
            .map((r) =>
              h("option", {
                value: r,
                text: ROLES[r],
                selected: r === "guru" ? true : null,
              }),
            ),
        );
        tbR.append(
          h(
            "tr",
            {},
            h("td", { text: nm(id) }),
            h("td", {}, sel),
            h(
              "td",
              { class: "act" },
              h("button", {
                class: "btn sm primary",
                type: "button",
                text: "Setujui",
                onclick: async () => {
                  try {
                    await CL.doc("users/" + id).set({
                      role: sel.value,
                      t: new Date().toISOString(),
                    });
                    await CL.doc("permintaan/" + id).delete();
                    toast("Akses diberikan.");
                  } catch (e) {
                    toast("Gagal menyimpan peran.");
                  }
                },
              }),
              " ",
              h("button", {
                class: "btn sm",
                type: "button",
                text: "Tolak",
                onclick: async () => {
                  try {
                    await CL.doc("permintaan/" + id).delete();
                  } catch (e) {
                    toast("Gagal.");
                  }
                },
              }),
            ),
          ),
        );
      });
    Object.keys(ROLEDOCS).forEach((id) => {
      const me = id === MYID;
      const sel = h(
        "select",
        { "aria-label": "Peran " + nm(id), disabled: me ? true : null },
        Object.keys(ROLES).map((r) =>
          h("option", {
            value: r,
            text: ROLES[r],
            selected: r === ROLEDOCS[id] ? true : null,
          }),
        ),
      );
      sel.addEventListener("change", async () => {
        try {
          await CL.doc("users/" + id).set({
            role: sel.value,
            t: new Date().toISOString(),
          });
          toast("Peran diubah.");
        } catch (e) {
          toast("Gagal mengubah peran.");
        }
      });
      tb.append(
        h(
          "tr",
          {},
          h("td", { text: nm(id) + (me ? " (Anda)" : "") }),
          h("td", {}, sel),
          h(
            "td",
            { class: "act" },
            me
              ? null
              : h("button", {
                  class: "btn sm",
                  type: "button",
                  text: "Cabut akses",
                  onclick: async () => {
                    if (
                      await confirmBox(
                        "Cabut akses " +
                          nm(id) +
                          "? Orang ini tidak bisa lagi memakai aplikasi sampai diberi peran lagi.",
                        "Cabut",
                        true,
                      )
                    ) {
                      try {
                        await CL.doc("users/" + id).delete();
                        toast("Akses dicabut.");
                      } catch (e) {
                        toast("Gagal mencabut akses.");
                      }
                    }
                  },
                }),
          ),
        ),
      );
    });
    const card = h(
      "div",
      { class: "card stack" },
      h("div", { class: "card-h" }, h("h2", { text: "Pengguna dan peran" })),
      h("p", {
        class: "small muted",
        text: "Bagikan aplikasi ini lewat tombol Bagikan di Claude dengan akses Contributor. Guru yang membuka tautan akan muncul di Permintaan akses di bawah, lalu Anda pilih perannya.",
      }),
    );
    card.append(
      h("h3", { text: "Permintaan akses" }),
      tbR.children.length
        ? h(
            "div",
            { class: "tbl" },
            h(
              "table",
              {},
              h(
                "thead",
                {},
                h(
                  "tr",
                  {},
                  ["Nama", "Peran", ""].map((x) => h("th", { text: x })),
                ),
              ),
              tbR,
            ),
          )
        : h("div", { class: "small muted", text: "Tidak ada permintaan." }),
    );
    card.append(
      h("h3", { text: "Pengguna aktif" }),
      tb.children.length
        ? h(
            "div",
            { class: "tbl" },
            h(
              "table",
              {},
              h(
                "thead",
                {},
                h(
                  "tr",
                  {},
                  ["Nama", "Peran", ""].map((x) => h("th", { text: x })),
                ),
              ),
              tb,
            ),
          )
        : h("div", { class: "small muted", text: "Belum ada." }),
    );
    card.append(
      h("p", {
        class: "small muted",
        text: "Pemilik dan Editor aplikasi selalu berperan Administrator. Setiap bidang hanya mengubah data bidangnya (Kurikulum, Kesiswaan, Sarana Prasarana). Guru dapat mengisi nilai, absensi, jurnal, konseling, dan laporan kerusakan.",
      }),
    );
    return card;
  }
  async function bootShared() {
    try {
      CL =
        window.claude && window.claude.use
          ? await Promise.race([
              window.claude.use("db"),
              new Promise((r) => setTimeout(() => r(null), 10000)),
            ])
          : null;
      UAPI = CL ? await window.claude.use("user") : null;
    } catch (e) {
      CL = null;
    }
    if (!CL || !UAPI) {
      SHARED = false;
      db = load();
      render();
      return;
    }
    SHARED = true;
    db = emptyDB();
    render();
    try {
      MYID = await UAPI.id();
      const me = await UAPI.me();
      MYNAME = (me && me.name) || "";
      IS_OWNER = await UAPI.isOwner();
      CAN_EDIT = await UAPI.canEdit();
    } catch (e) {}
    if (!MYID) {
      render();
      return;
    }
    CL.collection("users").onSnapshot(
      (s) => {
        const r = {};
        s.docs.forEach((d) => {
          const x = d.data();
          if (x && ROLES[x.role]) r[d.id] = x.role;
        });
        ROLEDOCS = r;
        usersReady = true;
        refreshNames();
        evalSession();
      },
      (e) => {
        console.error(e);
        usersReady = true;
        render();
      },
    );
    CL.collection("permintaan").onSnapshot(
      (s) => {
        const r = {};
        s.docs.forEach((d) => {
          r[d.id] = 1;
        });
        REQS = r;
        MYREQ = !!r[MYID];
        refreshNames();
        if (session && currentRoute() === "pengaturan") softRender();
        else if (!session) render();
      },
      () => {
        /* non-admin tidak boleh membaca semua permintaan */ CL.doc(
          "permintaan/" + MYID,
        ).onSnapshot(
          (d) => {
            MYREQ = d.exists;
            if (!session) render();
          },
          () => {},
        );
      },
    );
    window.addEventListener("pagehide", () => {
      if (SHARED && dataStarted) flush();
    });
  }
  bootShared();
})();
