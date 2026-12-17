let sky = can(2000, 600),
  ground = can(1680, 1180),
  bush = can(200, 132);
function hill(x, y, w, h, top, mid, base) {
  at(x, y, 1, () => {
    c.beginPath();
    c.moveTo(-w, h);
    c.bezierCurveTo(-w * 0.59, h * 0.88, -w * 0.55, 0, 0, 0);
    c.bezierCurveTo(w * 0.56, 0, w * 0.62, h * 0.85, w, h);
    c.lineTo(w, h + 100);
    c.lineTo(-w, h + 100);
    c.closePath();
    fill(grad(0, h, top, mid, base));
    c.clip();
    for (let j = 0; j < 14; j++) {
      let yy = 6 + (j * h) / 11,
        th = 3 + j * 0.85;
      for (let d = 0; d < 2; d++) {
        c.beginPath();
        c.moveTo(-w, yy + h * 0.64 - d * th * 0.6);
        c.quadraticCurveTo(0, yy - h * 0.64 - d * th * 0.6, w, yy + h * 0.64 - d * th * 0.6);
        c.strokeStyle = d ? top : base;
        c.globalAlpha = d ? 0.54 : 0.65;
        c.lineWidth = th;
        c.stroke();
      }
    }
    c.globalAlpha = 0.27;
    for (let j = 0; j < 1200; j++) e((R() - 0.5) * w * 1.6, R() * h, R() * 3, 1.3, top);
  });
}
function scene() {
  seed = 158;
  ctx(sky, () => {
    box(0, 0, 2000, 600, grad(0, 375, '#6dcddd', '#bceadf', '#ffdf9b', '#fff4cc'));
    let g = c.createRadialGradient(1110, 200, 46, 1110, 200, 240);
    g.addColorStop(0, '#ffe494');
    g.addColorStop(1, '#fff2ba00');
    box(800, 0, 600, 480, g);
    e(1110, 200, 62, 62, '#fffcdb');
    for (let j = 0; j < 3; j++) {
      for (let i = -1; i < 15; i++)
        hill(
          i * 170 + R() * 100,
          185 + R() * 68 + j * 53,
          185 + R() * 145,
          160,
          '#c4dfbc',
          ['#98caba', '#76b8a2', '#519888'][j],
          '#559584',
        );
      box(0, 230 + j * 55, 2000, 160, grad(230 + j * 55, 335 + j * 55, '#fff7cf00', '#fff3d4bf'));
    }
    for (let i = -1; i < 10; i++)
      hill(i * 260 + R() * 80, 310 + R() * 84, 250, 178, '#aed967', '#65ad55', '#307861');
    box(0, 370, 2000, 175, grad(370, 495, '#fffce400', '#fff9d7ce'));
    for (let [x, y, w] of [
      [-10, 372, 355],
      [320, 415, 365],
      [675, 338, 365],
      [960, 450, 370],
      [1310, 367, 360],
      [1610, 426, 385],
      [1940, 352, 330],
    ])
      hill(x, y, w, 243, '#c0e259', '#76b638', '#236446');
    box(0, 488, 2000, 112, grad(488, 600, '#e6f7be00', '#94c74b'));
  });
  ctx(bush, () => {
    for (let j = 0; j < 4; j++) {
      let y = 92 - j * 20;
      for (let i = 0; i < 7 - j; i++) {
        let x = 34 + 22 * i + 11 * j;
        e(x, y + R() * 10, 29, 24, ['#145335', '#247436', '#459b34', '#73bb38'][j]);
      }
      for (let i = 0; i < 45; i++) {
        let x = 100 + (R() - 0.5) * (168 - j * 30);
        leaf(
          x,
          y + 16 - R() * 18,
          0.36 + R() * 0.48,
          (x - 100) / 64 + R() * 1.6 - 0.8,
          [
            ['#388331', '#246933'],
            ['#499e34', '#62ad32'],
            ['#84c735', '#5fb236'],
            ['#b2df49', '#8ace35'],
          ][j][i % 2],
        );
      }
    }
  });
  ctx(ground, () => {
    box(0, 0, 1680, 1180, grad(0, 1180, '#94c74b', '#b7da57', '#9ece49', '#85bb42'));
    for (let i = 0; i < 10500; i++) {
      let x = R() * 1680,
        y = R() * 1180;
      e(x, y, 2 + R() * 10, 1 + R() * 3, i % 2 ? '#f5fa8744' : '#528b3130');
      if (i % 8 == 0) line('#639e39aa', 2, x - 3, y - 4, x, y, x + 2, y - 6);
      if (i % 17 == 0) flower(x, y, 1.8, i % 3 ? '#fff8ce' : '#ffad55');
    }
    for (let p of [
      [-20, 644, 421, 646, 654, 590, 908, 609, 1260, 651, 1700, 604],
      [560, 0, 580, 297, 555, 535, 630, 819, 586, 1200],
      [1025, 0, 1040, 470, 1032, 720, 1204, 919, 1510, 1010],
      [425, 360, 903, 368, 1210, 340],
    ]) {
      for (let [k, w] of [
        ['#93b53e', 67],
        ['#dfa957', 58],
        ['#f6ce80', 52],
      ])
        line(k, w, ...p);
      for (let j = 2; j < p.length; j += 2)
        for (let i = 0; i < 145; i++) {
          let f = R();
          e(
            p[j - 2] * (1 - f) + p[j] * f + R() * 40 - 20,
            p[j - 1] * (1 - f) + p[j + 1] * f + R() * 40 - 20,
            R() * 7,
            2,
            i % 2 ? '#db9d5044' : '#ffecac88',
          );
        }
    }
    let stream = [270, -50, 340, 249, 257, 469, 321, 727, 240, 946, 324, 1200];
    for (let [k, w] of [
      ['#72a33b', 156],
      ['#cc924f', 141],
      ['#ffda92', 125],
      ['#9be6ce', 113],
      ['#55c8c8', 98],
      ['#40b8c7', 74],
    ])
      line(k, w, ...stream);
    e(390, 855, 157, 108, '#eac477');
    e(390, 855, 150, 101, '#6bdacd');
    e(390, 855, 135, 90, '#44baca');
    for (let i = 0; i < 24; i++) {
      let a = R() * 6.28,
        x = 390 + cos(a) * R() * 133,
        y = 855 + sin(a) * R() * 83;
      e(x, y, 14, 8, '#359765');
      if (i % 3 == 0) flower(x, y - 7, 5, '#ffacce');
    }
    for (let i = 0; i < 14; i++) {
      let x = 199 + i * 15;
      box(x, 595 + abs(i - 7) * 2, 15, 85, '#824428', 4);
      box(x, 590 + abs(i - 7) * 2, 14, 82, '#dc9951', 3);
    }
    for (let y of [577, 657]) {
      line('#985129', 7, 196, y + 11, 295, y, 406, y + 11);
      for (let x of [200, 300, 400]) box(x, y - 5, 8, 34, '#874224', 3);
    }
    for (let [x, y, l] of [
      [587, 389, 6],
      [985, 392, 6],
      [629, 843, 6],
      [979, 862, 5],
      [1096, 858, 8],
      [1384, 498, 8],
      [404, 395, 3],
      [412, 805, 4],
      [625, 162, 4],
      [929, 154, 5],
    ]) {
      for (let j = 0; j < l; j++) {
        let a = x + sin(j * 0.7) * 10,
          b = y + j * 30;
        c.drawImage(bush, a - 37, b - 28, 73, 48);
        if (j % 2) flower(a + 18, b - 6, 3, '#fff4ce');
        if (j % 3 == 1) flower(a - 16, b + 2, 3, '#ffad4b');
      }
    }
    for (let y of [35, 108, 1115])
      for (let x = 0; x < 1750; x += 60) c.drawImage(bush, x - 45, y - 36, 104, 70);
  });
}
