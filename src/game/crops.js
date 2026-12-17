function act(i, a, auto = false) {
  let p = S.plots[i],
    err = (v) => {
      if (!auto) say(v);
    };
  if (i >= S.land * 6) return openP('land');
  if (!a) {
    if (p) return err('Ô này đã có chè');
    if (!pay(3, {}, auto ? 0 : 1)) return;
    S.plots[i] = { wet: S.weather == 1, g: 0, old: false };
  }
  if (a == 1) {
    if (!p) return err('Gieo trước khi tưới');
    if (p.wet) return err('Đã đủ nước');
    if (!S.water) return err('Lấy nước ở giếng');
    S.water--;
    p.wet = true;
  }
  if (a == 2) {
    if (!p || p.g < 24) return err('Chưa ra búp');
    if (full(0)) return err('Đầy kho búp');
    if (!auto && !pay(0, {}, 1)) return;
    let grade = oldLeaf(p) ? 0 : 1;
    p.ripe = null;
    p.old = true;
    p.g = 12;
    p.wet = weather[S.weather] == 'Mưa';
    add(0, 1, grade);
    S.harvest++;
    if (villageOnline) recordHarvest();
    S.xp += 3;
    if (!auto && navigator.vibrate) navigator.vibrate(16);
  }
  let [x, y] = plot(i);
  if (!auto) {
    fly(['+1', '−1', '+1'][a], x, y - 33, a == 1 ? 1 : a == 2 ? 20 : 10);
  }
  advance();
  if (!auto) hud();
  return true;
}

function fly(v, x, y, i) {
  puff.push({ v, x, y, i, b: t });
}
