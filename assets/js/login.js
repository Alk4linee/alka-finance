/* =========================================================
   login.js — Form login
   ========================================================= */

(() => {
  const form = document.getElementById("loginForm");
  const errorEl = document.getElementById("loginError");
  const pass = document.getElementById("password");
  const toggle = document.getElementById("togglePass");
  const card = document.querySelector(".auth__card");

  toggle.addEventListener("click", () => {
    const show = pass.type === "password";
    pass.type = show ? "text" : "password";
    toggle.textContent = show ? "Sembunyikan" : "Lihat";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const result = Auth.login(data.get("username"), data.get("password"), data.get("remember") === "on");

    if (!result.ok) {
      errorEl.textContent = result.message;
      // Kartu "menggeleng" pakai Motion
      Motion.animate(card, { x: [0, -14, 12, -8, 6, 0] }, { duration: 0.5 });
      return;
    }

    errorEl.textContent = "";
    const btn = form.querySelector("button[type=submit]");
    btn.textContent = "Berhasil masuk ✓";
    window.AlkaFX && AlkaFX.toast("Selamat datang, Alka ✨");

    const next = new URLSearchParams(location.search).get("next") || "dashboard.html";
    const safeNext = /^[a-z]+\.html$/.test(next) ? next : "dashboard.html";
    setTimeout(() => (location.href = safeNext), 900);
  });
})();
