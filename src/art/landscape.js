let sky = can(2000, 600),
  ground = can(1680, 1180),
  meadow = can(420, 360),
  bush = can(200, 132);

// A single shoreline blends the stream into the fishing pond. The same path
// clips the moving reflections and handles taps in world coordinates.
const stream = new Path2D(
  'M 202 -30 C 191 75 315 175 265 293 ' +
    'S 152 448 223 562 C 282 657 252 706 219 790 ' +
    'S 161 950 220 1062 Q 258 1130 239 1180 ' +
    'C 208 1420 -130 1300 -2500 1780 L -2500 1900 ' +
    'C -75 1420 330 1540 354 1180 C 361 1099 275 1048 298 979 ' +
    'C 322 907 456 982 510 888 C 553 810 477 759 404 755 ' +
    'C 302 749 403 663 316 526 C 256 432 365 359 371 254 ' +
    'S 288 58 322 -30 Z',
);
function paintWater() {
  c.save();
  c.lineJoin = 'round';
  for (const [color, width] of [
    ['#80af43', 40],
    ['#b98348', 27],
    ['#efbb70', 21],
    ['#ffe1a0', 12],
  ]) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(stream);
  }
  c.fillStyle = grad(0, 1180, '#3eacbb', '#54ced2', '#39afc5', '#4bc5be', '#36a1b6');
  c.fill(stream);
  c.clip(stream);
  for (const [color, width] of [
    ['#70e4d34d', 62],
    ['#8cebd68c', 30],
    ['#d4ffe7aa', 9],
  ]) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(stream);
  }
  c.restore();
}
function drawStream() {
  paintWater();
  c.save();
  c.clip(stream);
  for (let j = 0; j < 220; j++) {
    const x = 180 + R() * 220,
      y = R() * 1180;
    e(x, y, 6 + R() * 18, 1 + R() * 3, j % 2 ? '#eeffde28' : '#16678416');
  }
  // The wooden footbridge casts a soft shadow on the water.
  box(180, 600, 250, 100, grad(600, 700, '#154b4155', '#154b4155', '#154b4100'));
  c.restore();
  for (const [x, y, dir] of [
    [248, 144, -1],
    [374, 207, 1],
    [252, 326, -1],
    [322, 384, 1],
    [190, 457, -1],
    [312, 518, 1],
    [354, 692, 1],
    [222, 752, -1],
    [507, 813, 1],
    [434, 932, 1],
    [192, 979, -1],
    [340, 1102, 1],
  ]) {
    for (let k = 0; k < 3; k++) {
      const px = x + dir * (k - 1) * 10,
        py = y + sin(k * 7) * 14,
        r = 6 + R() * 7;
      e(px, py + 3, r + 3, r * 0.64, '#225d4844');
      e(px, py, r, r * 0.76, '#827961');
      e(px - 1, py - 3, r * 0.91, r * 0.53, '#cbc5a2');
      e(px - 3, py - 5, r * 0.48, r * 0.24, '#eee2bd');
    }
    for (let k = -1; k <= 1; k++) leaf(x + dir * 12, y + 2, 0.47 + R() * 0.44, k * 0.54, '#629936');
  }
  for (const [x, y] of [
    [288, 808],
    [325, 782],
    [442, 814],
    [473, 867],
    [359, 899],
    [379, 872],
    [255, 870],
  ]) {
    e(x, y + 3, 16, 9, '#227d79');
    e(x, y, 16, 9, '#55ac64');
    e(x - 3, y - 3, 9, 4, '#8ac664');
    if (x % 2) flower(x, y - 7, 5, '#ffb6c3');
  }
}
function drawRipples(edge) {
  if (sx(540) < 0 || sx(145) > W) return;
  c.save();
  c.clip(stream);
  c.beginPath();
  c.rect(0, edge + 26, MW, 550 - edge);
  c.rect(0, 690, MW, MH - 690);
  c.clip();
  c.lineCap = 'round';
  c.lineWidth = 2.3;
  for (let j = 0; j < 80; j++) {
    const f = (j * 0.618 + t * 0.19) % 1,
      x = 205 + ((j * 113) % 145),
      y = ((j * 179) % 1120) + f * 35,
      length = 6 + sin(f * PI) * 10;
    c.globalAlpha = 0.74 * sin(f * PI);
    c.strokeStyle = '#ecfff2';
    c.beginPath();
    c.moveTo(x - length, y);
    c.quadraticCurveTo(x, y + 3, x + length, y);
    c.stroke();
  }
  for (let j = 0; j < 4; j++) {
    const f = (t * 0.32 + j * 0.25) % 1;
    c.globalAlpha = 0.68 * (1 - f);
    c.beginPath();
    c.ellipse(310 + j * 37, 839 + sin(j * 9) * 36, 6 + f * 27, 2 + f * 8, 0, 0, 2 * PI);
    c.stroke();
  }
  c.restore();
}
function fishingSpot(x, y) {
  if (y < (S.land === 1 && cam.z > fit + 0.01 ? 145 : 0) || (y > 574 && y < 688)) return false;
  return ground.getContext('2d').isPointInPath(stream, x, y);
}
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
    for (let i = 0; i < 10500; i++) {
      let x = R() * 1680,
        y = R() * 1180;
      e(x, y, 2 + R() * 10, 1 + R() * 3, i % 2 ? '#f5fa8744' : '#528b3130');
      if (i % 8 == 0) line('#639e39aa', 2, x - 3, y - 4, x, y, x + 2, y - 6);
      if (i % 17 == 0) flower(x, y, 1.8, i % 3 ? '#fff8ce' : '#ffad55');
    }
    // Reuse the grass texture beyond the farm when zoomed out.
    ctx(meadow, () => c.drawImage(ground, 0, 0));
    c.save();
    c.globalCompositeOperation = 'destination-over';
    box(0, 0, 1680, 1180, grad(0, 1180, '#94c74b', '#b7da57', '#9ece49', '#85bb42'));
    c.restore();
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
    drawStream();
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
      [587, 403, 2],
      [985, 480, 2],
      [629, 855, 2],
      [1384, 517, 2],
      [542, 831, 1],
    ]) {
      for (let j = 0; j < l; j++) {
        let a = x + sin(j * 0.7) * 10,
          b = y + j * 30;
        c.drawImage(bush, a - 37, b - 28, 73, 48);
        if (j % 2) flower(a + 18, b - 6, 3, '#fff4ce');
        if (j % 3 == 1) flower(a - 16, b + 2, 3, '#ffad4b');
      }
    }
    // Vary height and spacing, leaving clear approaches to the bridge and plots.
    for (const [x, y, size] of [
      [122, 320, 0.93],
      [196, 346, 0.59],
      [98, 552, 0.77],
      [152, 805, 0.66],
      [77, 850, 0.9],
      [120, 1056, 0.72],
      [786, 283, 0.54],
      [543, 775, 0.55],
      [1100, 761, 0.58],
      [1311, 418, 0.63],
      [1569, 336, 0.94],
      [1493, 363, 0.56],
      [1590, 532, 0.73],
      [1543, 824, 0.95],
      [1617, 862, 0.59],
      [1516, 1075, 0.67],
    ])
      tree(x, y, size);
    for (const [x, y] of [
      [146, 86],
      [487, 70],
      [1356, 85],
      [1601, 1105],
      [875, 1134],
      [195, 1090],
    ])
      c.drawImage(bush, x - 52, y - 35, 104, 70);
  });
}
