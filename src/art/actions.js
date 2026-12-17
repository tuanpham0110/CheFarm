function drawTool(a, phase) {
  let w = sin(phase * PI);
  if (a == 0) {
    at(
      1,
      0,
      1,
      () => {
        box(-17, -12, 34, 33, '#9e571f', 9);
        box(-15, -12, 30, 28, '#f8b844', 8);
        box(-16, -14, 32, 6, '#fff0b0', 3);
        leaf(0, 10, 0.46, 0.6, '#50832e');
        e(-4, 4, 3, 5, '#fff6bc', -0.65);
      },
      w * 0.75,
    );
  } else if (a == 1 || a == 3) {
    at(
      0,
      0,
      1,
      () => {
        eRing(-14, -3, 10, '#226a86', 5);
        line('#256e84', 9, 11, 8, 29, -7);
        line('#68d6dd', 5, 11, 6, 29, -7);
        line('#215e7c', 9, 27, -12, 34, -4);
        box(-14, -13, 34, 33, '#206a8a', 6);
        box(-12, -11, 30, 26, '#4cbacf', 6);
        box(-15, -15, 36, 6, '#a8f1e7', 3);
        e(1, 4, 4, 7, '#d6ffff');
      },
      a == 3 ? -0.4 : 0.65 * w,
    );
  } else {
    line('#653415', 6, -11, 11, 10, -10);
    line('#bc6828', 4, -10, 9, 9, -11);
    c.beginPath();
    c.moveTo(6, -9);
    c.quadraticCurveTo(31, -19, 4, -33);
    c.quadraticCurveTo(43, -31, 13, -5);
    fill('#496168');
    c.beginPath();
    c.moveTo(10, -10);
    c.quadraticCurveTo(32, -23, 6, -32);
    c.quadraticCurveTo(40, -26, 13, -8);
    fill('#ebf5e9');
  }
}
function actionFx(j) {
  let [x, y] = j.a == 3 ? places[8] : plot(j.i),
    u = jobTime,
    xx = hero.x + facing * 44,
    yy = hero.y - 36;
  if (j.a == 0 || j.a == 1)
    for (let n = 0; n < (j.a ? 12 : 6); n++) {
      let f = u * 2.1 - n * (j.a ? 0.095 : 0.18);
      if (f < 0 || f > 1) continue;
      let px = xx + (x + sin(n * 13) * 26 - xx) * f,
        py = yy + (y - yy) * f * f - (j.a ? 4 : 19) * sin(PI * f);
      e(px, py, 4, j.a ? 6 : 4, j.a ? '#218ec8' : '#93501b');
      e(px, py - 1, 3, j.a ? 5 : 3, j.a ? '#a5f8ff' : '#ffdb70');
      if (f > 0.8) e(px, y, 12 * (f - 0.8) * 5, 3, '#d1fbff9c');
    }
  if (j.a == 2)
    for (let n = 0; n < 4; n++) {
      let f = clamp(u * 1.55 - n * 0.14, 0, 1);
      if (f > 0 && f < 1)
        leaf(
          x + (hero.x - 25 * facing - x) * f,
          y - 20 - 65 * sin(f * PI) - 30 * f,
          0.8,
          n + f * 4,
          '#d8ff53',
        );
    }
}
function farmSign(i) {
  let [x, y] = places[i],
    z = cam.z,
    px = sx(x),
    py = sy(y) + max(8, min(14, z * 14)),
    size = clamp(z * 20, 10, 14);
  let name = [
    'Giàn phơi',
    'Máy sao',
    'Máy vò',
    'Lò sấy',
    '',
    'Đóng gói',
    'Nhà riêng',
    'Chợ phiên',
    'Giếng',
    'Chuồng gà',
    'Chuồng bò',
    'Kho chè',
    'Bến xe',
    'Quán trà',
    'Làng bên',
  ][i];
  if (px < -24 || px > W + 24 || py < 0 || py > H) return;
  c.font = size + 'px N';
  let w = c.measureText(name).width + 13,
    h = size + 7;
  drawSign(i, name, px, py, size);
}
