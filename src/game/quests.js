function tasks() {
  return [
    ['Gieo 1 ô', 10, +S.plots.some((p, j) => p && j != 0), 1],
    ['Tưới 1 ô', 1, +S.plots.some((p) => p?.wet || p?.old), 1],
    ['Hái búp', 20, S.harvest, 1],
    ...chain.map((i) => [
      'Thu ' + names[outputs[i]].toLowerCase(),
      20 + outputs[i],
      S.made[outputs[i]],
      1,
    ]),
    ['Bán gói chè', 16, +!!S.soldTea, 1],
    ['Giao đơn', 16, S.sent, 1],
    ['Mở đồi', 10, S.land, 2],
    ['Nâng máy', 12, S.lv, 3],
    ['Trang trí', 9, beauty(), 4],
    ['Mở đồi cuối', 10, S.land, 3],
  ];
}
function completed() {
  let q = tasks()[S.chapter];
  return !!q && q[2] >= q[3];
}
function advance() {
  if (completed() && !just) {
    just = true;
    guide = null;
    fly('+1', hero.x, hero.y, 3);
  }
  if (level() > S.lastLevel) {
    S.lastLevel = level();
    let a = $('ding');
    a.innerHTML =
      ico(4) + level() + ico([0, 10, 11, 10, 12, 31, 10, 32, 5, 33, 14, 34, 14][level()]);
    paintIcons(a);
    a.hidden = false;
    clearTimeout(levelTimer);
    levelTimer = setTimeout(() => (a.hidden = true), 2500);
  }
}
function claim() {
  if (!completed()) return;
  S.chapter++;
  if (S.showTutorial && S.chapter === 4) {
    S.showTutorial = false;
    say('Mẻ đầu đã xong! Xem tiếp ở Thêm → Hướng dẫn chơi.');
  }
  S.xp += 20;
  S.gold += 35;
  just = false;
  guide = null;
  log('Nhiệm vụ +35 vàng • +20 XP');
  fly('+35', hero.x, hero.y, 0);
  advance();
  dirty++;
}
