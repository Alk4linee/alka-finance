/* =========================================================
   anggaran.js — Uang saku bulanan & batas per kategori
   ========================================================= */

(() => {
  const { CATEGORIES, rupiah } = Store;
  const RING_LEN = 2 * Math.PI * 64; // keliling lingkaran r=64

  function renderAllowance(animateRing) {
    const s = Store.summary();
    const pct = s.allowance ? Math.min(1, s.spent / s.allowance) : 0;
    document.getElementById("ringPct").textContent = Math.round(pct * 100) + "%";
    document.getElementById("spentText").textContent = rupiah(s.spent);
    document.getElementById("remainText").textContent = rupiah(s.remaining);

    const ring = document.getElementById("ringValue");
    ring.style.strokeDasharray = RING_LEN;
    const target = RING_LEN * (1 - pct);
    if (animateRing) {
      gsap.fromTo(ring, { strokeDashoffset: RING_LEN }, {
        strokeDashoffset: target,
        duration: 1.8,
        ease: "expo.out",
        delay: 0.6,
      });
    } else {
      gsap.to(ring, { strokeDashoffset: target, duration: 0.8, ease: "power3.out" });
    }
  }

  function renderBudgets() {
    const totals = Store.totalsByCategory();
    document.getElementById("budgetGrid").innerHTML = Object.entries(CATEGORIES)
      .map(([key, c]) => {
        const limit = Store.budgets[key] || 0;
        const used = totals[key] || 0;
        const pct = limit ? Math.round((used / limit) * 100) : 0;
        const tone = pct >= 90 ? "is-danger" : pct >= 60 ? "" : "is-emerald";
        const note = pct >= 100 ? "Sudah lewat batas!" : pct >= 90 ? "Hampir habis" : "Masih aman";
        return `
        <article class="glass budget" data-motion-card data-hover data-key="${key}">
          <div class="budget__top">
            <span class="budget__name"><span class="cat-row__icon">${c.icon}</span>${c.label}</span>
            <span class="budget__pct">${pct}%</span>
          </div>
          <div class="progress ${tone}"><span data-width="${Math.min(100, pct)}"></span></div>
          <div class="budget__meta"><span>${rupiah(used)} terpakai</span><span>${note}</span></div>
          <label class="budget__input">
            Batas
            <input class="input" type="number" min="0" step="10000" value="${limit}" data-budget="${key}">
          </label>
        </article>`;
      })
      .join("");
  }

  // Simpan uang saku
  const allowanceInput = document.getElementById("allowanceInput");
  allowanceInput.value = Store.allowance;
  document.getElementById("allowanceForm").addEventListener("submit", (e) => {
    e.preventDefault();
    Store.setAllowance(allowanceInput.value);
    renderAllowance(false);
    AlkaFX.toast("Uang saku bulanan diperbarui");
  });

  // Simpan batas kategori (saat input selesai diubah)
  document.getElementById("budgetGrid").addEventListener("change", (e) => {
    const input = e.target.closest("[data-budget]");
    if (!input) return;
    Store.setBudget(input.dataset.budget, input.value);
    const card = input.closest(".budget");
    const totals = Store.totalsByCategory();
    const limit = Store.budgets[input.dataset.budget];
    const pct = limit ? Math.round((totals[input.dataset.budget] / limit) * 100) : 0;
    card.querySelector(".budget__pct").textContent = pct + "%";
    const bar = card.querySelector(".progress");
    bar.className = "progress " + (pct >= 90 ? "is-danger" : pct >= 60 ? "" : "is-emerald");
    gsap.to(bar.firstElementChild, { width: Math.min(100, pct) + "%", duration: 0.9, ease: "expo.out" });
    Motion.animate(card, { scale: [1, 1.03, 1] }, { duration: 0.5 });
    AlkaFX.toast(`Batas ${CATEGORIES[input.dataset.budget].label} disimpan`);
  });

  renderBudgets();
  renderAllowance(true);
})();
