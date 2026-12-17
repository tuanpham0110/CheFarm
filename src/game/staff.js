// Preserve V3 contract indices 0 and 1. A paused shift stores its remaining seconds.
const roles = [
  {
    name: 'Người hái',
    icon: 42,
    fee: 45,
    goods: 7,
    count: 3,
    detail: 'Hái búp chín, dừng khi kho đầy.',
  },
  {
    name: 'Thợ xưởng',
    icon: 12,
    fee: 45,
    goods: 11,
    count: 1,
    detail: 'Nạp, thu và chuyển mẻ qua năm trạm.',
  },
  {
    name: 'Người gieo',
    icon: 40,
    fee: 24,
    goods: 9,
    count: 1,
    detail: 'Gieo ô trống, dùng thêm 3 vàng mỗi ô.',
  },
  {
    name: 'Người tưới',
    icon: 41,
    fee: 30,
    goods: 8,
    count: 2,
    detail: 'Tưới ô khô, tự múc nước khi hết.',
  },
];
const shiftSeconds = 600;
function onDuty(i) {
  return S.workers[i] > S.clock;
}
function hire(i, barter = false) {
  const role = roles[i];
  if (!role || onDuty(i) || S.paused[i] || (i === 1 && !built(5))) return;
  if (!pay(barter ? 0 : role.fee, barter ? { [role.goods]: role.count } : {})) return;
  S.workers[i] = S.clock + shiftSeconds;
  S.output[i] = 0;
  log(role.name + ' bắt đầu ca 10 phút');
  dirty++;
}
function toggleShift(i) {
  if (onDuty(i)) {
    S.paused[i] = S.workers[i] - S.clock;
    S.workers[i] = 0;
  } else if (S.paused[i]) {
    S.workers[i] = S.clock + S.paused[i];
    S.paused[i] = 0;
  }
  dirty++;
}
function vacantJob(a) {
  const available = validJobs(a);
  return available[0];
}
function workStatus(i) {
  const reserve = S.jobs.filter((j) => j.a === 0).length * 3;
  if (i === 2) {
    if (vacantJob(0) == null) return 'Đã kín luống';
    if (S.gold < reserve + 3) return 'Chờ 3 vàng';
    return 'Đang gieo';
  }
  if (i === 3) return vacantJob(1) == null ? 'Cây đủ nước' : S.water ? 'Đang tưới' : 'Đến giếng';
  if (i === 0) return full(0) ? 'Kho đầy' : vacantJob(2) == null ? 'Chờ búp' : 'Đang hái';
  if (full(6)) return 'Kho gói đầy';
  return chain.some((j) => S.q[j].length || S.stock[inputs[j]])
    ? 'Đang chế biến'
    : 'Chờ nguyên liệu';
}
function crewTick(old) {
  for (let i = 0; i < roles.length; i++)
    if (S.workers[i] > old && !onDuty(i)) {
      log(roles[i].name + ' hết ca • ' + S.output[i] + ' lượt');
      dirty++;
    }
  if (floor(old / 2) === floor(S.clock / 2)) return;
  for (const [id, a] of [
    [0, 2],
    [2, 0],
    [3, 1],
  ]) {
    if (!onDuty(id)) continue;
    let k = vacantJob(a);
    if (k == null) continue;
    if (a === 0 && S.gold < 3 * (1 + S.jobs.filter((j) => j.a === 0).length)) continue;
    if (a === 2 && S.stock[0] + S.jobs.filter((j) => j.a === 2).length >= cap()) continue;
    if (a === 1) {
      if (S.weather === 1) continue;
      if (S.water <= S.jobs.filter((j) => j.a === 1).length && S.water < 16) {
        S.water = 16;
        dirty++;
        continue;
      }
      if (!S.water) continue;
    }
    if (act(k, a, true)) {
      S.output[id]++;
      dirty++;
      if (now() - S.last < 2 && document.visibilityState === 'visible') lastCrew[id] = { k, t };
    }
  }
}
let lastCrew = {};
function drawCrew() {
  for (let i of [0, 2, 3]) {
    if (!onDuty(i)) continue;
    let j = lastCrew[i],
      active = j && t - j.t < 1.7;
    let [x, y] = plot(active ? j.k : 0);
    if (!active) {
      x = plot(1)[0] + (i === 0 ? -1 : i === 2 ? 0 : 1) * 92 + sin(t + i) * 12;
      y = plot(1)[1] - 53;
    } else {
      x += j.k % 3 === 2 ? 49 : -49;
      y += 25;
    }
    person(
      x,
      y,
      0.42,
      [i % 2, i % 3, 0, 1],
      [i === 0 ? 2 : i === 2 ? 1 : 3, 1, 0, 0, 0],
      !active,
      active && j.k % 3 === 2 ? -1 : 1,
      active ? { a: i === 0 ? 2 : i - 2 } : null,
      active ? (t - j.t) / 1.7 : 0,
    );
    icon(roles[i].icon, x + 23, y - 12, 35);
    hit(x, y - 30, 26, 35, () => openP('staff'));
  }
}
function crewPanel() {
  let html =
    '<div class="crewSummary">' +
    ico(0, 21) +
    '<b id="staffGold">' +
    S.gold +
    '</b>' +
    ' <span>Ca 10 phút · Không tự gia hạn</span></div>';
  for (let i of [2, 3, 0, 1]) {
    const r = roles[i],
      active = onDuty(i),
      paused = S.paused[i];
    html +=
      '<section class="worker"><div class="role">' +
      ico(r.icon, 32) +
      '<b>' +
      r.name +
      '</b>' +
      (active
        ? timer(S.workers[i])
        : paused
          ? '<span>Dừng · ' + Math.ceil(paused) + ' s</span>'
          : '') +
      '</div><small>' +
      r.detail +
      '</small>';
    if (active || paused) {
      html +=
        '<div class="shift"><span data-work="' +
        i +
        '">' +
        (active ? workStatus(i) : 'Đã dừng') +
        ' · ' +
        S.output[i] +
        ' lượt</span>' +
        btn(active ? 'Tạm dừng' : 'Tiếp tục', () => toggleShift(i), !active) +
        '</div>';
    } else if (i === 1 && !built(5)) html += btn('Mở xưởng đóng gói ›', () => visit(5));
    else
      html +=
        '<div class="hire">' +
        btn(r.count + ' ' + names[r.goods].toLowerCase() + ' (' + S.stock[r.goods] + ')', () =>
          hire(i, true),
        ) +
        btn('Thuê · ' + r.fee + ' vàng', () => hire(i), true) +
        '</div>';
    html += '</section>';
  }
  return html;
}
