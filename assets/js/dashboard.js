/* =========================================================
   dashboard.js — Ringkasan keuangan Alka
   (dirender sebelum main.js, jadi animasinya otomatis jalan)
   ========================================================= */

(() => {
  const { CATEGORIES, rupiah } = Store;
  const s = Store.summary();

  document.getElementById("todayLong").textContent = Store.longToday();

  // ---------- Kartu statistik ----------
  const diff = s.yesterday ? Math.round(((s.today - s.yesterday) / s.yesterday) * 100) : 0;
  const pctUsed = s.allowance ? Math.min(100, Math.round((s.spent / s.allowance) * 100)) : 0;
  const top = CATEGORIES[s.topCategory];

  document.getElementById("stats").innerHTML = `
    <article class="glass glass--dark stat stat--hero" data-motion-card data-hover>
      <span class="mini-label">Sisa uang saku bulan ini</span>
      <div class="big-number" data-count="${s.remaining}" data-format="rupiah">${rupiah(s.remaining)}</div>
      <small>dari ${rupiah(s.allowance)} · terpakai ${pctUsed}%</small>
      <div class="progress is-emerald" style="margin-top:14px;background:rgba(255,255,255,.12)">
        <span data-width="${pctUsed}"></span>
      </div>
    </article>
    <article class="glass stat" data-motion-card data-hover>
      <span class="mini-label">Hari ini</span>
      <div class="big-number" data-count="${s.today}" data-format="rupiah">${rupiah(s.today)}</div>
      <span class="trend ${diff > 0 ? "is-up" : ""}">${diff > 0 ? "▲" : "▼"} ${Math.abs(diff)}% vs kemarin</span>
    </article>
    <article class="glass stat" data-motion-card data-hover>
      <span class="mini-label">Rata-rata / hari</span>
      <div class="big-number" data-count="${s.avgDaily}" data-format="rupiah">${rupiah(s.avgDaily)}</div>
      <small>bulan ini</small>
    </article>
    <article class="glass stat" data-motion-card data-hover>
      <span class="mini-label">Paling boros di</span>
      <div class="big-number" style="font-size:1.6rem">${top.icon} ${top.label}</div>
      <small>${rupiah(s.topAmount)} bulan ini</small>
    </article>
  `;

  // ---------- Grafik 7 hari ----------
  const days = Store.last7Days();
  const max = Math.max(...days.map((d) => d.total), 1);
  document.getElementById("chart").innerHTML = days
    .map(
      (d) => `
      <div class="chart__col">
        <div class="chart__bar ${d.isToday ? "is-today" : ""}"
             style="height:${Math.max(4, (d.total / max) * 100)}%"
             data-value="${rupiah(d.total)}"></div>
        <span class="chart__label">${d.label}</span>
      </div>`
    )
    .join("");
  const weekTotal = days.reduce((a, d) => a + d.total, 0);
  document.getElementById("weekTotal").textContent = rupiah(weekTotal);

  // ---------- Kategori ----------
  const totals = Store.totalsByCategory();
  document.getElementById("catList").innerHTML = Object.keys(CATEGORIES)
    .sort((a, b) => totals[b] - totals[a])
    .map((key) => {
      const c = CATEGORIES[key];
      const budget = Store.budgets[key] || 1;
      const pct = Math.min(100, Math.round((totals[key] / budget) * 100));
      const tone = pct >= 90 ? "is-danger" : pct >= 60 ? "" : "is-emerald";
      return `
        <div class="cat-row">
          <div class="cat-row__icon">${c.icon}</div>
          <div>
            <div class="cat-row__name">${c.label}</div>
            <div class="progress ${tone}"><span data-width="${pct}"></span></div>
          </div>
          <div class="cat-row__value">${rupiah(totals[key])}</div>
        </div>`;
    })
    .join("");

  // ---------- Transaksi terbaru ----------
  const recent = Store.all().slice(0, 5);
  document.getElementById("recentList").innerHTML = recent.length
    ? recent
        .map(
          (t) => `
        <li class="tx" data-motion-card data-hover="flat">
          <div class="tx__icon">${CATEGORIES[t.category].icon}</div>
          <div>
            <div class="tx__name">${escapeHtml(t.name)}</div>
            <div class="tx__meta">${CATEGORIES[t.category].label} · ${Store.prettyDate(t.date)}</div>
          </div>
          <div class="tx__amount">−${rupiah(t.amount)}</div>
        </li>`
        )
        .join("")
    : `<li class="empty">Belum ada pengeluaran. Hemat banget! 🌿</li>`;

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }
})();
