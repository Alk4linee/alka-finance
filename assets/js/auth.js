/* =========================================================
   auth.js — Login & Logout (demo, disimpan di localStorage)
   Dipanggil di <head> supaya halaman yang dilindungi langsung
   di-redirect sebelum kontennya sempat tampil.
   ========================================================= */

const Auth = (() => {
  const SESSION_KEY = "alka_session";

  // Akun demo. Untuk tugas/latihan saja — jangan pakai cara ini di website sungguhan,
  // karena password di sisi browser bisa dilihat siapa pun.
  const ACCOUNT = {
    username: "alka",
    password: "alka123",
    name: "Alka",
    fullName: "Alka",
    email: "alka@student.ac.id",
    major: "Sistem Informasi",
    campus: "UPN \"Veteran\" Yogyakarta",
  };

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function isLoggedIn() {
    return !!getSession();
  }

  function login(username, password, remember) {
    const u = String(username || "").trim().toLowerCase();
    if (u !== ACCOUNT.username || password !== ACCOUNT.password) {
      return { ok: false, message: "Username atau password salah. Coba lagi ya." };
    }
    const session = { user: ACCOUNT.username, name: ACCOUNT.name, loginAt: new Date().toISOString() };
    const store = remember ? localStorage : sessionStorage;
    store.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true, session };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html?logout=1";
  }

  function getUser() {
    return isLoggedIn() ? { ...ACCOUNT, password: undefined, session: getSession() } : null;
  }

  // Halaman dengan <html data-protected> wajib login
  function guard() {
    const html = document.documentElement;
    if (html.hasAttribute("data-protected") && !isLoggedIn()) {
      const page = location.pathname.split("/").pop() || "dashboard.html";
      location.replace("login.html?next=" + encodeURIComponent(page));
    }
    if (html.hasAttribute("data-guest-only") && isLoggedIn()) {
      location.replace("dashboard.html");
    }
  }

  // Tombol Masuk / Keluar di navbar (elemen #navAuth)
  function renderNav() {
    const slot = document.getElementById("navAuth");
    if (slot) {
      slot.innerHTML = isLoggedIn()
        ? `<a class="btn btn--ghost btn--sm" href="dashboard.html">Dashboard</a>
           <button class="btn btn--sm" data-logout>Keluar</button>`
        : `<a class="btn btn--sm" href="login.html">Masuk <span class="arrow">→</span></a>`;
    }
    document.querySelectorAll("[data-logout]").forEach((btn) => {
      btn.addEventListener("click", logout);
    });
    document.querySelectorAll("[data-user-name]").forEach((el) => {
      el.textContent = ACCOUNT.name;
    });
  }

  guard();
  document.addEventListener("DOMContentLoaded", renderNav);

  return { login, logout, isLoggedIn, getUser, ACCOUNT };
})();
