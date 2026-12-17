const $ = (id) => document.getElementById(id),
  cv = $('map'),
  PI = Math.PI,
  { sin, cos, min, max, round, floor, abs } = Math,
  clamp = (x, a, b) => max(a, min(x, b)),
  can = (w, h) => {
    let c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
let c = cv.getContext('2d'),
  W,
  H,
  D,
  t = 0,
  seed = 11,
  R = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  cam = { x: 720, y: 500, z: 1 },
  puff = [],
  spots = [],
  tool = -1,
  mode = '',
  selected = 0,
  notice,
  offline = 0,
  failed = false;
function ctx(a, f) {
  let old = c;
  c = a.getContext('2d');
  f();
  c = old;
}
function at(x, y, s, f, r = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(s, s);
  f();
  c.restore();
}
function fill(k) {
  c.fillStyle = k;
  c.fill();
}
function grad(y, b, ...colors) {
  let g = c.createLinearGradient(0, y, 0, b);
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
  return g;
}
function e(x, y, a, b, k, r = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, 2 * PI);
  fill(k);
}
function box(x, y, w, h, k, r = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fill(k);
}
function poly(k, ...v) {
  c.beginPath();
  for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
  c.closePath();
  fill(k);
}
function line(k, w, ...v) {
  c.beginPath();
  for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
  c.strokeStyle = k;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.stroke();
}
function txt(a, x, y, s, k = '#503421', stroke = '', b = 3, font = 'N') {
  c.font = s + 'px ' + font;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = b;
    c.lineJoin = 'round';
    c.strokeText(a, x, y);
  }
  c.fillStyle = k;
  c.fillText(a, x, y);
}
function leaf(x, y, s, r, k = '#83c338') {
  at(
    x,
    y,
    s,
    () => {
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-16, -14, 0, -31);
      c.quadraticCurveTo(17, -10, 0, 0);
      fill(k);
      line('#ffffb966', 1.5, 0, 0, 0, -23);
    },
    r,
  );
}
function sprout(x, y, s) {
  at(x, y, s, () => {
    leaf(0, 0, 1, -1, '#9bdb36');
    leaf(0, 0, 1.16, 0.94, '#d8ef51');
    leaf(0, -3, 0.78, -0.06, '#eff980');
  });
}
function flower(x, y, s, k) {
  for (let i = 0; i < 5; i++)
    e(x + cos(i * 1.257) * s, y + sin(i * 1.257) * s, s * 0.8, s * 0.8, k);
  e(x, y, s * 0.72, s * 0.72, '#ffaf27');
}
function cloud(x, y, s) {
  at(x, y, s, () => {
    for (let [a, b, d] of [
      [-61, 1, 29],
      [-28, -7, 37],
      [14, -13, 52],
      [56, -2, 34],
      [87, 5, 19],
    ])
      e(a, b, d, d * 0.54, '#fffbe5');
    e(0, 7, 116, 9, '#fffbe5');
  });
}
