/* =========================================================
   profil.js — Data diri Alka, statistik, reset & logout
   ========================================================= */

(() => {
  const user = Auth.getUser();
  const all = Store.all();
  const days = new Set(all.map((t) => t.date)).size;
  const cats = new Set(all.map((t) => t.category)).size;

  document.getElementById("statCount").dataset.count = all.length;
  document.getElementById("statDays").dataset.count = days;
  document.getElementById("statCats").dataset.count = cats;

  const loginAt = new Date(user.session.loginAt).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

  document.getElementById("infoList").innerHTML = `
    <li><span>Nama</span><span>${user.fullName}</span></li>
    <li><span>Username</span><span>@${user.username}</span></li>
    <li><span>Email</span><span>${user.email}</span></li>
    <li><span>Program studi</span><span>${user.major}</span></li>
    <li><span>Kampus</span><span>${user.campus}</span></li>
    <li><span>Uang saku bulanan</span><span>${Store.rupiah(Store.allowance)}</span></li>
    <li><span>Login sejak</span><span>${loginAt}</span></li>
  `;

  // Reset data contoh — pakai klik dua kali supaya tidak tidak sengaja
  const resetBtn = document.getElementById("resetData");
  let armed = false;
  resetBtn.addEventListener("click", () => {
    if (!armed) {
      armed = true;
      resetBtn.textContent = "Klik sekali lagi untuk yakin";
      setTimeout(() => {
        armed = false;
        resetBtn.textContent = "Reset data contoh";
      }, 3000);
      return;
    }
    Store.reset();
    AlkaFX.toast("Data dikembalikan ke contoh awal");
    setTimeout(() => location.reload(), 900);
  });
})();
