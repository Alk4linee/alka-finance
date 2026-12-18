/* =========================================================
   data.js — Penyimpanan data pengeluaran (localStorage)
   ========================================================= */

const Store = (() => {
  const KEY = "alka_data_v1";

  const CATEGORIES = {
    makan: { label: "Makan", icon: "🍜" },
    kopi: { label: "Kopi & Jajan", icon: "☕" },
    transport: { label: "Transport", icon: "🛵" },
    kuliah: { label: "Kuliah", icon: "📚" },
    hiburan: { label: "Hiburan", icon: "🎬" },
    lainnya: { label: "Lainnya", icon: "✦" },
  };

  const DEFAULT_BUDGETS = {
    makan: 900000,
    kopi: 250000,
    transport: 300000,
    kuliah: 250000,
    hiburan: 150000,
    lainnya: 150000,
  };

  // ---------- util tanggal ----------
  const pad = (n) => String(n).padStart(2, "0");
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = () => toISO(new Date());
  const daysAgo = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return toISO(d);
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ---------- data contoh supaya website langsung "hidup" ----------
  function seed() {
    const samples = [
      ["Nasi goreng burjo", "makan", 15000, 0],
      ["Es kopi susu", "kopi", 18000, 0],
      ["Bensin motor", "transport", 25000, 0],
      ["Ayam geprek", "makan", 17000, 1],
      ["Print tugas RBPL", "kuliah", 12000, 1],
      ["Gojek ke kampus", "transport", 14000, 2],
      ["Makan siang kantin", "makan", 13000, 2],
      ["Nonton bioskop", "hiburan", 45000, 3],
      ["Matcha latte", "kopi", 22000, 3],
      ["Soto ayam", "makan", 14000, 4],
      ["Fotokopi modul", "kuliah", 8000, 4],
      ["Indomie + telur", "makan", 10000, 5],
      ["Parkir kampus", "transport", 3000, 5],
      ["Kuota internet", "lainnya", 55000, 6],
      ["Gudeg", "makan", 20000, 6],
      ["Kopi susu gula aren", "kopi", 20000, 8],
      ["Laundry", "lainnya", 30000, 9],
      ["Mie ayam", "makan", 13000, 10],
    ];
    return {
      allowance: 2000000,
      budgets: { ...DEFAULT_BUDGETS },
      transactions: samples.map(([name, category, amount, ago]) => ({
        id: uid(),
        name,
        category,
        amount,
        date: daysAgo(ago),
      })),
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const fresh = seed();
    save(fresh);
    return fresh;
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  let state = load();

  // ---------- CRUD ----------
  function all() {
    // Urut tanggal terbaru; kalau tanggal sama, yang terakhir dicatat tampil di atas
    return state.transactions
      .map((t, i) => ({ t, i }))
      .sort((a, b) => (a.t.date < b.t.date ? 1 : a.t.date > b.t.date ? -1 : b.i - a.i))
      .map((x) => x.t);
  }

  function add({ name, category, amount, date }) {
    const tx = { id: uid(), name: name.trim(), category, amount: Number(amount), date: date || todayISO() };
    state.transactions.push(tx);
    save(state);
    return tx;
  }

  function remove(id) {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    save(state);
  }

  function setAllowance(v) {
    state.allowance = Math.max(0, Number(v) || 0);
    save(state);
  }

  function setBudget(cat, v) {
    state.budgets[cat] = Math.max(0, Number(v) || 0);
    save(state);
  }

  function reset() {
    state = seed();
    save(state);
  }

  // ---------- perhitungan ----------
  const sum = (list) => list.reduce((s, t) => s + t.amount, 0);

  function thisMonth() {
    const prefix = todayISO().slice(0, 7);
    return state.transactions.filter((t) => t.date.startsWith(prefix));
  }

  function byDate(iso) {
    return state.transactions.filter((t) => t.date === iso);
  }

  function totalsByCategory(list = thisMonth()) {
    const out = {};
    Object.keys(CATEGORIES).forEach((k) => (out[k] = 0));
    list.forEach((t) => (out[t.category] = (out[t.category] || 0) + t.amount));
    return out;
  }

  function last7Days() {
    const names = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = toISO(d);
      days.push({ iso, label: i === 0 ? "Hari ini" : names[d.getDay()], total: sum(byDate(iso)), isToday: i === 0 });
    }
    return days;
  }

  function summary() {
    const month = thisMonth();
    const spent = sum(month);
    const today = sum(byDate(todayISO()));
    const yesterday = sum(byDate(daysAgo(1)));
    const dayOfMonth = new Date().getDate();
    const cats = totalsByCategory(month);
    const topKey = Object.keys(cats).sort((a, b) => cats[b] - cats[a])[0];
    return {
      allowance: state.allowance,
      spent,
      remaining: state.allowance - spent,
      today,
      yesterday,
      avgDaily: Math.round(spent / dayOfMonth),
      topCategory: topKey,
      topAmount: cats[topKey],
      count: state.transactions.length,
    };
  }

  // ---------- format ----------
  const rupiah = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");

  function prettyDate(iso) {
    if (iso === todayISO()) return "Hari ini";
    if (iso === daysAgo(1)) return "Kemarin";
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  }

  const longToday = () =>
    new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return {
    CATEGORIES,
    get budgets() {
      return state.budgets;
    },
    get allowance() {
      return state.allowance;
    },
    all,
    add,
    remove,
    setAllowance,
    setBudget,
    reset,
    thisMonth,
    totalsByCategory,
    last7Days,
    summary,
    rupiah,
    prettyDate,
    longToday,
    todayISO,
  };
})();
