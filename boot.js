/* Layar masuk, lalu memuat app.js setelah pengguna terautentikasi. */
(function () {
  const box = document.getElementById("login");
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
  const BRAND =
    '<div class="brand"><img class="logo" src="logo.png?v=2" alt="Logo SMPIT Al-Huda" width="44" height="44"><div><b>SMP IT Al Huda</b><span>Sistem Informasi Akademik Sekolah</span></div></div>';

  function fatal(msg) {
    box.innerHTML =
      '<div class="auth gut"><div class="card">' +
      BRAND +
      '<div class="note bad">' +
      esc(msg) +
      "</div></div></div>";
  }
  if (!window.__configOk)
    return fatal(
      "Konfigurasi belum diisi. Buka config.js lalu isi SUPABASE_URL dan SUPABASE_ANON_KEY.",
    );
  if (!window.Auth)
    return fatal(
      "Pustaka Supabase gagal dimuat. Periksa koneksi internet lalu muat ulang.",
    );

  async function startApp() {
    await Auth.start();
    box.innerHTML = "";
    const out = document.getElementById("logout");
    out.hidden = false;
    out.onclick = () => Auth.signOut();
    const s = document.createElement("script");
    s.src = "app.js";
    document.body.appendChild(s);
  }

  function showLogin(mode) {
    const reg = mode === "daftar";
    box.innerHTML =
      '<div class="auth gut"><div class="card">' +
      BRAND +
      "<h2>" +
      (reg ? "Daftar akun" : "Masuk") +
      "</h2>" +
      (reg
        ? '<p class="small muted">Akun pertama yang terdaftar menjadi Administrator. Pendaftaran akun berikutnya memakai email yang harus sudah tercatat pada profil Pendidik dan perlu disetujui Administrator.</p>'
        : "") +
      '<form id="lf" novalidate style="display:flex;flex-direction:column;gap:12px">' +
      (reg
        ? '<label class="fld"><span>Nama lengkap</span><input id="l-nama" type="text" autocomplete="name"></label>'
        : "") +
      '<label class="fld"><span>Email</span><input id="l-email" type="email" autocomplete="email" autocapitalize="none"></label>' +
      '<label class="fld"><span>Kata sandi' +
      (reg ? " (minimal 8 karakter)" : "") +
      '</span><input id="l-pw" type="password" autocomplete="' +
      (reg ? "new-password" : "current-password") +
      '"></label>' +
      '<div id="l-err" class="note bad" hidden></div>' +
      '<button class="btn primary" type="submit" id="l-go">' +
      (reg ? "Daftar" : "Masuk") +
      "</button></form>" +
      '<div class="row" style="justify-content:space-between">' +
      '<button class="btn ghost sm" type="button" id="l-sw">' +
      (reg ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar") +
      "</button>" +
      (reg
        ? ""
        : '<button class="btn ghost sm" type="button" id="l-rs">Lupa kata sandi</button>') +
      "</div></div></div>";

    const $ = (id) => document.getElementById(id),
      err = $("l-err"),
      go = $("l-go");
    const fail = (m) => {
      err.className = "note bad";
      err.textContent = m;
      err.hidden = false;
      go.disabled = false;
    };
    $("l-sw").onclick = () => showLogin(reg ? "masuk" : "daftar");
    if ($("l-rs"))
      $("l-rs").onclick = async () => {
        const email = $("l-email").value.trim();
        if (!email)
          return fail("Isi email lebih dulu, lalu tekan Lupa kata sandi.");
        try {
          await Auth.reset(email);
          err.className = "note";
          err.textContent =
            "Tautan atur ulang kata sandi dikirim ke email Anda.";
          err.hidden = false;
        } catch (e) {
          fail("Gagal mengirim email. Coba lagi nanti.");
        }
      };
    $("lf").onsubmit = async (ev) => {
      ev.preventDefault();
      err.hidden = true;
      go.disabled = true;
      const email = $("l-email").value.trim(),
        pw = $("l-pw").value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return fail("Format email tidak valid.");
      try {
        if (reg) {
          const nama = $("l-nama").value.trim();
          if (!nama) return fail("Nama wajib diisi.");
          if (pw.length < 8) return fail("Kata sandi minimal 8 karakter.");
          const hasSession = await Auth.signUp(nama, email, pw);
          if (hasSession) return startApp();
          err.className = "note";
          err.textContent =
            "Pendaftaran berhasil. Buka email Anda untuk konfirmasi, lalu masuk.";
          err.hidden = false;
          go.disabled = false;
        } else {
          await Auth.signIn(email, pw);
          startApp();
        }
      } catch (e) {
        const m = String((e && e.message) || "");
        fail(
          /email_not_registered_as_educator/i.test(m)
            ? "Email belum terdaftar pada data Pendidik. Hubungi administrator sekolah."
            : reg && /database error saving new user/i.test(m)
              ? "Pendaftaran ditolak. Akun selain administrator pertama harus memakai email yang tercatat pada Data Pendidik. Jika email sudah cocok, minta administrator memeriksa skema Supabase."
            : /invalid login/i.test(m)
              ? "Email atau kata sandi salah."
              : /already|registered/i.test(m)
                ? "Email ini sudah terdaftar. Silakan masuk."
                : /confirm/i.test(m)
                  ? "Email belum dikonfirmasi. Cek kotak masuk Anda."
                  : "Terjadi kesalahan: " + m,
        );
      }
    };
    const f = box.querySelector("input");
    if (f) f.focus();
  }

  Auth.session().then((s) => (s ? startApp() : showLogin("masuk")));
})();
