// Xếp việc ở startAt, thực hiện và trừ tài nguyên khi farmerTick gọi act.
let hero = { x: 720, y: 617, tx: 720, ty: 617 },
  dt = 0;
function hit(x, y, w, h, fn) {
  spots.push({ x, y, w, h, fn });
}
const jobNames = ['Gieo hạt', 'Tưới nước', 'Hái chè', 'Múc nước'],
  jobIcons = [40, 41, 42, 1];
let facing = 1,
  jobTime = 0,
  doing = false,
  jobLast = 0,
  menuOpen = false,
  viewPlan = null,
  lastWorked = -1,
  menuKey = '';
function nextAction(i) {
  let p = S.plots[i];
  return !p ? 0 : p.g >= 24 ? 2 : !p.wet ? 1 : -1;
}
function validJobs(a) {
  let l = [];
  for (let i = 0; i < S.land * 6; i++)
    if (nextAction(i) == a && !S.jobs.some((j) => j.i == i)) l.push(i);
  return l.sort((i, j) => {
    let dist = (k) =>
      k === lastWorked ? -1 : Math.hypot(plot(k)[0] - hero.x, plot(k)[1] - hero.y);
    return a == 2 ? S.plots[i].ripe - S.plots[j].ripe : dist(i) - dist(j);
  });
}
function secondsToBud(p) {
  return Math.ceil((24 - p.g) / [1, 1.3, 0.8, 1, 0.55, 1][S.weather]);
}
function startAt(i, a, quiet = false) {
  let fail = (m) => {
    if (!quiet) say(m);
    return false;
  };
  if (i < 0 || i >= S.land * 6) return false;
  let p = S.plots[i];
  if (S.jobs.some((j) => j.i == i)) return fail('Đã xếp việc cho ô này');
  if (a < 0) return fail('Còn khoảng ' + secondsToBud(p) + ' giây ra búp');
  if (nextAction(i) != a)
    return fail(
      !p
        ? 'Cần gieo hạt trước'
        : p.g >= 24
          ? 'Búp đã sẵn sàng để hái'
          : !p.wet
            ? 'Cây đang cần nước'
            : 'Cây đang lớn • ' + secondsToBud(p) + ' giây',
    );
  let n = S.jobs.filter((j) => j.a == a).length;
  if (a == 0 && S.gold < 3 * (n + 1)) return fail('Mỗi ô cần 3 vàng');
  if (a == 2 && S.stock[0] + n >= cap()) {
    if (!quiet) openP('stock');
    return fail('Kho đầy • Bán bớt hoặc làm héo');
  }
  if (a != 1 && S.en <= S.jobs.filter((j) => j.a == 0 || j.a == 2).length) {
    if (!quiet) openP('rest');
    return fail('Cần thêm năng lượng');
  }
  if (a == 1 && n >= S.water && !S.jobs.some((j) => j.a == 3)) S.jobs.push({ i: -1, a: 3 });
  S.jobs.push({ i, a });
  guide = null;
  pan = null;
  save();
  return true;
}
function heroDo(a) {
  let i = validJobs(a)[0];
  if (i == null) {
    if (!a && S.land < 3) {
      openP('land');
      return;
    }
    let wait = S.plots.filter((p) => p && p.wet && p.g < 24).map(secondsToBud);
    return say(
      [
        'Đã trồng kín các luống',
        'Không có cây cần tưới',
        wait.length ? 'Còn khoảng ' + min(...wait) + ' giây ra búp' : 'Chưa có búp chín',
      ][a],
    );
  }
  closeMenu();
  setTool(-1);
  if (startAt(i, a)) lookAtPlot(i);
}
function closeMenu() {
  menuKey = '';
  menuOpen = false;
  $('ring').innerHTML = '';
}
function showHands() {
  if (sx(hero.x) < 20 || sx(hero.x) > W - 20 || sy(hero.y) < 110 || sy(hero.y) > H - 70) homeCam();
  if (menuOpen) {
    closeMenu();
    return;
  }
  setTool(-1);
  guide = null;
  pan = null;
  menuOpen = true;
  drawHands();
  placeMenu();
}
function drawHands() {
  let r = $('ring'),
    counts = [0, 1, 2].map((a) => validJobs(a).length);
  let mk = counts.join() + ',' + S.chapter;
  if (mk === menuKey) return;
  menuKey = mk;
  let best = counts[2] ? 2 : counts[1] && S.chapter != 0 ? 1 : counts[0] ? 0 : 1;
  r.innerHTML =
    '<div id="hands">' +
    counts
      .map(
        (n, j) =>
          '<button class="' +
          (best == j && n ? 'green' : '') +
          '" aria-label="' +
          jobNames[j] +
          '" onclick="heroDo(' +
          j +
          ')">' +
          ico(jobIcons[j], 32) +
          '<strong>' +
          jobNames[j] +
          '</strong><small>' +
          n +
          ' ô</small></button>',
      )
      .join('') +
    '<button aria-label="Mặc đồ" onclick="closeMenu();openP(\'wear\')">' +
    ico(8, 30) +
    '<strong>Tủ đồ</strong></button></div>';
  paintIcons(r);
}
function placeMenu() {
  let x = sx(hero.x),
    y = sy(hero.y),
    r = $('ring');
  let anchor = clamp(x, 142, W - 142),
    head = y - 166 * clamp(0.41 / cam.z, 0.64, 0.86) * cam.z,
    below = head < 146;
  r.style.left = anchor + 'px';
  r.style.top = clamp(below ? y + 18 : head - 97, 55, H - 164) + 'px';
  r.style.setProperty('--pointer', clamp(x - anchor + 130, 12, 248) + 'px');
  r.classList.toggle('below', below);
}
function lookAtPlot(i) {
  let [x, y] = plot(i);
  if (sx(x) < 55 || sx(x) > W - 55 || sy(y) < 130 || sy(y) > H - 98 || cam.z < 0.69)
    viewPlan = { from: { ...cam }, x: x + (i % 3 == 2 ? 26 : -26), y, t0: t, z: max(0.88, fit) };
}
function animateView() {
  if (!viewPlan) return;
  let v = viewPlan,
    f = clamp((t - v.t0) / 0.4, 0, 1);
  f = f * f * (3 - 2 * f);
  for (let k of ['x', 'y', 'z']) cam[k] = v.from[k] + (v[k] - v.from[k]) * f;
  limit();
  if (f == 1) viewPlan = null;
}
function farmerTick(elapsed) {
  let h = hero;
  while (elapsed > 0 && S.jobs.length) {
    let j = S.jobs[0],
      a = j.a;
    if ((a == 3 && S.water == 16) || (a != 3 && nextAction(j.i) != a)) {
      S.jobs.shift();
      jobTime = 0;
      doing = false;
      continue;
    }
    let [x, y] = a == 3 ? places[8] : plot(j.i),
      sign = a == 3 ? 1 : j.i % 3 == 2 ? -1 : 1;
    h.tx = x - sign * 64;
    h.ty = y + (a == 3 ? 15 : 23);
    let dx = h.tx - h.x,
      dy = h.ty - h.y,
      d = Math.hypot(dx, dy),
      speed = 470;
    if (d > 0.05) {
      doing = false;
      let f = min(1, (speed * elapsed) / d);
      h.x += dx * f;
      h.y += dy * f;
      facing = dx < 0 ? -1 : 1;
      elapsed -= (f * d) / speed;
      if (f < 1) return;
    }
    doing = true;
    facing = sign;
    let length = a == 1 ? 1 : 0.84,
      used = min(elapsed, length * (1 - jobTime));
    jobTime += used / length;
    elapsed -= used;
    if (jobTime < 0.99999) return;
    if (a == 3) {
      guide = null;
      let n = 16 - S.water;
      S.water = 16;
      fly('+' + n, x, y - 65, 1);
      hud();
    } else if (a == 1 && !S.water) {
      S.jobs.unshift({ a: 3, i: -1 });
      doing = false;
      jobTime = 0;
      continue;
    } else act(j.i, a);
    S.jobs.shift();
    jobTime = 0;
    doing = false;
    dirty++;
    if (menuOpen) drawHands();
    if (a != 3) lastWorked = j.i;
    if (!S.jobs.length) {
      h.tx = x - sign * (a == 3 ? 85 : j.i % 3 == 1 ? 188 : 87);
      h.ty = y + 42;
    }
    save();
  }
}
function stopWork() {
  S.jobs = [];
  jobTime = 0;
  doing = false;
  hero.tx = hero.x;
  hero.ty = hero.y;
  save();
}
