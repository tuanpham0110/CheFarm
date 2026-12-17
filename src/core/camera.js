let MW = 900,
  MH = 1280,
  center = 0,
  fit = 1,
  tall = true,
  terrain = can(900, 1280),
  baseY = 0,
  focusTime = 0;
function sx(x) {
  return W / 2 + (x - cam.x) * cam.z;
}
function sy(y) {
  return center + (y - cam.y) * cam.z;
}
function limit() {
  let w = (W * 0.5) / cam.z,
    h = min(center - 48, H - center - 60) / cam.z;
  cam.x = w >= MW / 2 ? MW / 2 : clamp(cam.x, w, MW - w);
  cam.y = h >= MH / 2 ? MH / 2 : clamp(cam.y, h, MH - h);
}
function zoom(a, x = W / 2, y = center) {
  viewPlan = null;
  pan = null;
  let old = cam.z;
  cam.z = clamp(old * a, fit, max(1.8, fit * 2));
  cam.x += (x - W / 2) * (1 / old - 1 / cam.z);
  cam.y += (y - center) * (1 / old - 1 / cam.z);
  limit();
  closeMenu();
}
function homeCam() {
  viewPlan = null;
  pan = null;
  guide = null;
  cam = { x: MW / 2, y: MH / 2, z: fit };
  setTool(-1);
}
function focusAt(x, y, field = false) {
  viewPlan = null;
  guide = { x, y, field };
  pan = { ...cam, start: t };
  focusTime = t;
  move(x + 50, y + 68);
}
function plot(i, layout = S.layout) {
  let [x, y] = tall
      ? [
          [446, 314],
          [446, 478],
          [446, 642],
        ][floor(i / 6)]
      : [
          [741, 204],
          [393, 204],
          [1089, 204],
        ][floor(i / 6)],
    col = (i % 3) - 1,
    row = floor((i % 6) / 3);
  return [
    x + col * 109 + (row - 0.5) * (layout == 1 ? 26 : 0),
    y + row * 73 + abs(col) * (layout == 2 ? -18 : 0),
  ];
}
function arrange() {
  tall = W / H < 1.2;
  MW = tall ? 900 : 1480;
  MH = tall ? 1280 : 880;
  let top = max(53, H * (tall ? 0.18 : 0.135)),
    bot = H - (H < 500 ? 54 : 88);
  fit = min(W / MW, (bot - top) / MH);
  center = (bot + top) / 2;
  baseY = center - (MH * fit) / 2;
  places.splice(
    0,
    15,
    ...(tall
      ? [
          [156, 878],
          [349, 878],
          [542, 878],
          [735, 878],
          [0, 0],
          [737, 1040],
          [260, 175],
          [500, 1050],
          [661, 173],
          [156, 436],
          [745, 444],
          [463, 166],
          [192, 1053],
          [710, 1210],
          [444, 1225],
        ]
      : [
          [240, 531],
          [445, 531],
          [650, 531],
          [855, 531],
          [0, 0],
          [1060, 531],
          [146, 180],
          [1250, 527],
          [135, 338],
          [1340, 173],
          [1345, 348],
          [151, 755],
          [1285, 760],
          [913, 760],
          [510, 760],
        ]),
  );
  lotsMap = places.map((p) => [...p]);
  lotsMap.push(
    ...(tall
      ? [
          [159, 668],
          [741, 668],
        ]
      : [
          [331, 758],
          [1098, 760],
        ]),
  );
  held = null;
  applyLayout();
  obstacles.splice(
    0,
    6,
    ...(tall
      ? [
          [137, 289],
          [735, 286],
          [123, 509],
          [715, 518],
          [261, 727],
          [819, 730],
        ]
      : [
          [215, 363],
          [455, 363],
          [626, 361],
          [832, 362],
          [993, 352],
          [1160, 347],
        ]),
  );
  hero.x = hero.tx = tall ? 229 : 733;
  hero.y = hero.ty = tall ? 366 : 395;
  terrain = can(MW, MH);
  seed = 441;
  ctx(terrain, () => {
    box(0, 0, MW, MH, grad(0, MH, '#94c74b', '#b7da57', '#9ece49', '#85bb42'));
    for (let j = 0; j < 4300; j++) {
      let x = R() * MW,
        y = R() * MH;
      e(x, y, 3 + R() * 12, 1 + R() * 3, j % 2 ? '#fbff9944' : '#7eab3933');
      if (j % 11 == 0) line('#77a13777', 2, x - 3, y - 4, x, y, x + 3, y - 6);
      if (j % 23 == 0) flower(x, y, 2, j % 3 ? '#fffbe2' : '#ffb04a');
    }
    for (let path of tall
      ? [
          [0, 201, 322, 229, 718, 215, 927, 167],
          [215, 210, 225, 680, 126, 954, 587, 928, 757, 1077, 887, 1129],
          [660, 198, 656, 688, 743, 915],
          [222, 735, 449, 760, 658, 735],
          [302, 949, 326, 1271],
        ]
      : [
          [0, 384, 431, 385, 1044, 393, 1480, 377],
          [187, 0, 185, 247, 297, 603, 632, 638, 1125, 609, 1454, 661],
          [1284, 0, 1270, 390, 1173, 612, 1167, 880],
          [519, 642, 519, 880],
        ]) {
      for (let [k, w] of [
        ['#93b53e', 61],
        ['#dfa957', 54],
        ['#f6ce80', 49],
      ])
        line(k, w, ...path);
      for (let j = 2; j < path.length; j += 2)
        for (let i = 0; i < 140; i++) {
          let f = R();
          e(
            path[j - 2] * (1 - f) + path[j] * f + R() * 35 - 18,
            path[j - 1] * (1 - f) + path[j + 1] * f + R() * 35 - 18,
            R() * 6,
            2,
            i % 2 ? '#db9d5044' : '#ffecac88',
          );
        }
    }
    let river = tall
      ? [7, -20, 67, 274, 25, 571, 64, 856, 10, 1167]
      : [5, -10, 54, 296, 7, 540, 77, 806, 39, 937];
    for (let [k, w] of [
      ['#8cb149', 102],
      ['#e6ad67', 91],
      ['#91e5ca', 76],
      ['#53c5ca', 60],
    ])
      line(k, w, ...river);
    let [ax, ay] = pond();
    for (let [r, k] of [
      [120, '#95b941'],
      [111, '#e2ae68'],
      [104, '#8be0ce'],
      [92, '#4bc6ca'],
    ])
      e(ax, ay, r, r * 0.66, k);
    for (let j = 0; j < 12; j++) {
      let x = ax + cos(j * 4) * 78,
        y = ay + sin(j * 4) * 43;
      e(x, y, 14, 8, '#409f76');
      if (j % 3 == 0) flower(x, y - 7, 5, '#ffb2bd');
    }
    let by = tall ? 230 : 305;
    for (let j = 0; j < 9; j++)
      box(3 + j * 14, by + abs(j - 4) * 2, 13, 63, '#a15e32', 4),
        box(3 + j * 14, by - 5 + abs(j - 4) * 2, 13, 58, '#e4a25a', 4);
    for (let j = 0; j < 10; j++) {
      let x = j < 10 ? MW - 9 - R() * 23 : 24,
        y = j < 10 ? (j * MH) / 9 : j % 10 < 5 ? 18 : MH - 15;
      if (j >= 10) x = ((j % 5) * MW) / 4;
      tree(x, y, 0.78 + R() * 0.31);
    }
    for (let j = 0; j < 22; j++) {
      let x = j % 2 ? MW - 64 : 94,
        y = R() * MH;
      flower(x, y, 4, j % 3 ? '#fff9d5' : '#ff9750');
      leaf(x + 6, y + 5, 0.53, 0.82, '#6a9e32');
    }
  });
}
function canopy(x, y, s) {
  at(x, y, s, () => {
    e(3, 13, 57, 49, '#355d4255');
    e(0, 2, 53, 49, '#215e50');
    e(-1, -7, 51, 45, '#248274');
    e(-9, -15, 43, 34, '#389a73');
    e(-16, -24, 30, 22, '#56ad7d');
    for (let a = 0; a < 5; a++)
      e(-19 + sin(a * 4) * 20, -24 + cos(a * 7) * 11, 7, 4, '#a8d174', -0.4);
  });
}
function pond() {
  return tall ? [113, 1168] : [715, 773];
}

function resize() {
  W = innerWidth;
  H = innerHeight;
  D = min(devicePixelRatio, 2);
  arrange();
  cv.width = W * D;
  cv.height = H * D;
  c.setTransform(D, 0, 0, D, 0, 0);
  homeCam();
}
