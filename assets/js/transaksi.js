/* =========================================================
   transaksi.js — Tambah, cari, filter & hapus pengeluaran
   ========================================================= */

(() => {
  const { CATEGORIES, rupiah } = Store;
  const form = document.getElementById("txForm");
  const list = document.getElementById("txList");
  const filters = document.getElementById("filters");
  const search = document.getElementById("search");
  const summaryEl = document.getElementById("txSummary");
  let activeFilter = "semua";

  // ---------- Pilihan kategori di form ----------
  document.getElementById("catPicker").innerHTML = Object.entries(CATEGORIES)
    .map(
      ([key, c], i) => `
      <label>
        <input type="radio" name="category" value="${key}" ${i === 0 ? "checked" : ""}>
        <span><b>${c.icon}</b>${c.label}</span>
      </label>`
    )
    .join("");

  // ---------- Chip filter ----------
  filters.innerHTML =
    `<button class="chip is-active" data-filter="semua">Semua</button>` +
    Object.entries(CATEGORIES)
      .map(([key, c]) => `<button class="chip" data-filter="${key}">${c.icon} ${c.label}</button>`)
      .join("");

  filters.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    filters.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    activeFilter = chip.dataset.filter;
    render();
  });

  search.addEventListener("input", render);

  // Tanggal default = hari ini
  form.elements.date.value = Store.todayISO();

  // ---------- Render daftar ----------
  function render(highlightId) {
    const q = search.value.trim().toLowerCase();
    const items = Store.all().filter(
      (t) => (activeFilter === "semua" || t.category === activeFilter) && t.name.toLowerCase().includes(q)
    );

    list.innerHTML = items.length
      ? items
          .map(
            (t) => `
          <li class="tx" data-id="${t.id}" data-motion-card data-hover="flat">
            <div class="tx__icon">${CATEGORIES[t.category].icon}</div>
            <div>
              <div class="tx__name">${escapeHtml(t.name)}</div>
              <div class="tx__meta">${CATEGORIES[t.category].label} · ${Store.prettyDate(t.date)}</div>
            </div>
            <div class="tx__amount">−${rupiah(t.amount)}</div>
            <button class="tx__del" title="Hapus" aria-label="Hapus ${escapeHtml(t.name)}">×</button>
          </li>`
          )
          .join("")
      : `<li class="empty">Tidak ada pengeluaran yang cocok.</li>`;

    const total = items.reduce((a, t) => a + t.amount, 0);
    summaryEl.innerHTML = `<span>${items.length} catatan</span><strong>Total ${rupiah(total)}</strong>`;

    if (window.AlkaFX) {
      AlkaFX.revealCards(list);
      AlkaFX.refresh();
    }

    if (highlightId) {
      const el = list.querySelector(`[data-id="${highlightId}"]`);
      if (el) {
        Motion.animate(
          el,
          { backgroundColor: ["rgba(230,211,174,.9)", "rgba(255,255,255,.55)"] },
          { duration: 1.6, delay: 0.4 }
        );
      }
    }
  }

  // ---------- Hapus (dengan animasi keluar Motion) ----------
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".tx__del");
    if (!btn) return;
    const item = btn.closest(".tx");
    Motion.animate(item, { opacity: 0, x: 60, scale: 0.95 }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] }).then(
      () => {
        Store.remove(item.dataset.id);
        render();
        AlkaFX.toast("Pengeluaran dihapus");
      }
    );
  });

  // ---------- Tambah ----------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements.txName.value.trim();
    const amount = Number(form.elements.amount.value);
    if (!name || !amount || amount <= 0) {
      Motion.animate(form, { x: [0, -10, 10, -6, 6, 0] }, { duration: 0.45 });
      AlkaFX.toast("Isi nama dan nominal dulu ya");
      return;
    }
    const tx = Store.add({ name, amount, category: form.elements.category.value, date: form.elements.date.value });
    form.elements.txName.value = "";
    form.elements.amount.value = "";
    form.elements.txName.focus();

    // reset filter supaya item baru terlihat
    activeFilter = "semua";
    search.value = "";
    filters.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c.dataset.filter === "semua"));

    render(tx.id);
    AlkaFX.toast(`Tercatat: ${name} −${rupiah(amount)}`);
  });

  // Tombol nominal cepat
  document.querySelectorAll("[data-quick]").forEach((b) =>
    b.addEventListener("click", () => {
      form.elements.amount.value = b.dataset.quick;
    })
  );

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  render();
})();
