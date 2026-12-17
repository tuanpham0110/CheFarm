// Giữ khóa lưu và thứ tự chỉ số vật phẩm tương thích với V3.
let S = {
  started: false,
  looks: [0, 0, 0, 0],
  wear: [0, 0, 0, 0, 0],
  owned: [],
  gold: 260,
  water: 16,
  en: 32,
  xp: 0,
  last: now(),
  clock: 0,
  stock: Array(15).fill(0),
  plots: Array(18).fill(null),
  land: 1,
  layout: 0,
  lv: 1,
  q: steps.map(() => []),
  workers: [0, 0],
  animals: [0, 0],
  stall: [null, null, null],
  trucks: [],
  decor: [],
  inside: [],
  house: 1,
  pet: 0,
  pets: [],
  cleared: [],
  harvest: 0,
  sales: 0,
  sent: 0,
  done: [],
  log: [],
  chapter: 0,
  days: 0,
  seen: [],
  gift: '',
  spin: '',
  event: '',
  help: 0,
  tea: 0,
  weather: 0,
};
let lastSave = null,
  stale = false,
  recovered = false;
function loadFarm() {
  const initial = S;
  for (const name of [key, 'chefarm_longcoc_53', 'chefarm_longcoc_42', 'chefarm_longcoc_31']) {
    let raw;
    try {
      raw = localStorage.getItem(name);
    } catch {
      break;
    }
    if (name === key) lastSave = raw;
    if (raw == null) continue;
    try {
      const data = JSON.parse(raw);
      if (
        !data?.started ||
        !Array.isArray(data.stock) ||
        !Array.isArray(data.plots) ||
        !Array.isArray(data.q) ||
        data.v > 2
      )
        throw Error('Invalid save');
      S = { ...JSON.parse(JSON.stringify(initial)), ...data };
      for (const [field, value] of Object.entries(initial)) {
        if (Array.isArray(value) && !Array.isArray(S[field])) throw Error(field);
        if (typeof value === 'number' && !Number.isFinite(S[field])) throw Error(field);
      }
      S.stock = initial.stock.map((_, j) =>
        Number.isSafeInteger(S.stock[j]) && S.stock[j] >= 0 ? S.stock[j] : 0,
      );
      S.plots = initial.plots.map((_, j) => (Number.isFinite(S.plots[j]?.g) ? S.plots[j] : null));
      S.q = initial.q.map((_, j) => (Array.isArray(S.q[j]) ? S.q[j] : []));
      S.land = clamp(floor(S.land), 1, 3);
      S.chapter = clamp(floor(S.chapter), 0, 14);
      if (S.v !== 2 && S.stock.slice(0, 7).some((n) => n > 100000))
        throw Error('Invalid legacy stock');
      migrate();
      if (
        ![S.types, S.orders, S.sites, S.levels, S.made, S.bins, S.paused, S.output, S.jobs].every(
          Array.isArray,
        ) ||
        !Number.isFinite(S.capacity) ||
        !S.types.length ||
        S.sites.length < 15 ||
        S.levels.length < 6 ||
        S.made.length < 7
      )
        throw Error('Incomplete farm');
      const slots = locationIds().map((i) => S.positions?.[i]);
      if (
        !Array.isArray(S.positions) ||
        new Set(slots).size !== slots.length ||
        slots.some((i) => !allLots().includes(i))
      )
        S.positions = Array.from({ length: 15 }, (_, i) => i);
      S.jobs = S.jobs.filter(
        (j) =>
          j?.a === 3 ||
          (Number.isInteger(j?.i) && j.i >= 0 && j.i < 6 * S.land && [0, 1, 2].includes(j.a)),
      );
      for (let j = 0; j < 7; j++) {
        if (!Array.isArray(S.bins[j]) || S.bins[j].length !== S.stock[j])
          throw Error('Invalid bins');
      }
      for (const i of chain)
        if (S.q[i].some((job) => !Number.isFinite(job?.left))) throw Error('Invalid job');
      if (S.orders.some((o) => !Number.isFinite(o?.end))) S.orders = [];
      return;
    } catch {
      recovered = true;
      S = initial;
    }
  }
  migrate();
}
function pauseStaleTab() {
  if (stale) return;
  stale = true;
  $('conflict').showModal();
}
window.addEventListener('storage', (e) => {
  if ((e.key === key || e.key === null) && localStorage.getItem(key) !== lastSave) pauseStaleTab();
});
function save() {
  if (S.started && !stale)
    try {
      if (localStorage.getItem(key) !== lastSave) return pauseStaleTab();
      if (recovered && lastSave !== null) localStorage.setItem(key + '_damaged', lastSave);
      const data = JSON.stringify(S);
      localStorage.setItem(key, data);
      lastSave = data;
      recovered = false;
      failed = false;
      return true;
    } catch {
      if (!failed) say('Trình duyệt đang chặn lưu. Tiến trình chỉ có trong phiên này.');
      failed = true;
    }
}

let guide = null,
  pan = null,
  stamp = 0,
  just = false,
  levelTimer,
  dirty = 0;
function migrate() {
  S.jobs ??= [];
  S.positions ??= Array.from({ length: 15 }, (_, i) => i);
  S.paused ??= [0, 0, 0, 0];
  S.output ??= [0, 0, 0, 0];
  S.workers[2] ??= 0;
  S.workers[3] ??= 0;
  if (S.v === 2) return;
  let old = S.started;
  S.v = 2;
  S.capacity = max(8, ...S.stock.slice(0, 7));
  S.bins = Array.from({ length: 7 }, (_, j) => Array(S.stock[j]).fill(1));
  S.sites = Array(15).fill(0);
  S.levels = Array(6).fill(S.lv);
  S.types = [0];
  S.made = Array(7).fill(0);
  S.orders = [];
  S.serial = 0;
  if (!old) {
    S.plots[0] = { g: 10, wet: false };
    S.chapter = 0;
  } else {
    let was = S.chapter;
    S.chapter = was >= 12 ? 11 : was >= 10 ? 9 : was >= 9 ? 8 : was >= 8 ? 7 : min(was, 7);
    for (let i of sites)
      if ((i < 6 && S.built) || i == 7 || (i == 12 && S.trucks.length)) S.sites[i] = -1;
    for (let i of chain) if (S.seen.includes(outputs[i])) S.made[outputs[i]] = 1;
    S.stock[4] += S.stock[5] + S.q[4].length;
    S.stock[5] = 0;
    S.bins[4] = Array(S.stock[4]).fill(1);
    S.bins[5] = [];
    S.capacity = max(S.capacity, S.stock[4]);
    S.q[4] = [];
    for (let i of chain) {
      let end = S.clock;
      S.q[i] = S.q[i].map((v) => {
        let left = max(0, v - end);
        end = max(v, end);
        return { left, total: max(left, pace(i)), k: 1 };
      });
    }
    for (let p of S.plots) if (p?.g >= 24) p.ripe = S.clock;
  }
  S.lastLevel = level();
}
