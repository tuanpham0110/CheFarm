// Đơn vị giây. Các bước tối đa một giây giữ đúng thứ tự khi tính bù.
function simulate(dt) {
  let old = S.clock;
  S.clock += dt;
  S.en = min(32, S.en + floor(S.clock / 10) - floor(old / 10));
  let w = floor(S.clock / 100) % 6;
  if (w != S.weather) {
    S.weather = w;
    for (let p of S.plots) if (p && w == 4 && p.g < 24) p.g = max(0, p.g - 5);
    if (w == 4) log('Giông làm chậm lứa chè đang lớn.');
  }
  S.plots.forEach((p, i) => {
    if (!p) return;
    if (w == 1) p.wet = true;
    if (p.wet) p.g = min(24, p.g + dt * [1, 1.3, 0.8, 1, 0.55, 1][w]);
    if (p.g >= 24) {
      p.ripe ??= S.clock;
    }
  });
  crewTick(old);
  for (let i of sites)
    if (S.sites[i] > 0 && S.sites[i] <= S.clock) {
      S.sites[i] = -1;
      if (guide?.x === places[i][0]) guide = null;
      if (i == 12 && !S.trucks.length) S.trucks.push(null);
      fly('✓', ...places[i], 11);
      S.xp += 4;
      dirty++;
    }
  for (let i of [...chain].reverse()) {
    if (!built(i)) continue;
    let j = outputs[i],
      q = S.q[i],
      auto = onDuty(1);
    if (auto) {
      collect(i, true);
      queue(i, true);
    }
    // Transfer any fraction left in this tick to the next queued batch.
    let remaining = dt;
    while (remaining > 0 && ready(i) < cap() - S.stock[j]) {
      const job = q.find((o) => o.left > 0);
      if (!job) break;
      const used = min(remaining, job.left);
      remaining -= used;
      job.left -= used;
      if (job.left) break;
      dirty++;
      fly('+1', ...places[i], 20 + j);
      if (auto) collect(i, true);
    }
  }
  if (built(12)) renew();
  for (let a of [S.stall, S.trucks])
    a.forEach((v, i) => {
      if (v && v.end <= S.clock) {
        a[i] = null;
        S.gold += v.money;
        S.xp += a == S.stall ? 8 : 20;
        if (a == S.stall) {
          S.sales++;
          if (v.name == names[6]) S.soldTea = true;
        } else {
          S.sent++;
          add(12);
        }
        log(v.name + ' +' + v.money + ' vàng');
        if (dt < 2 && document.visibilityState == 'visible') {
          fly('+' + v.money, ...places[a == S.stall ? 7 : 12], 0);
          say(S.log[0]);
        }
        advance();
      }
    });
  advance();
}
let catchUpLeft = 0;
function tick() {
  if (!S.started) return;
  let n = now(),
    dt = clamp(n - S.last, 0, 14400);
  S.last = n;
  while (dt > 0) {
    let a = min(dt, 1);
    catchUpLeft = dt - a;
    simulate(a);
    dt -= a;
  }
}
