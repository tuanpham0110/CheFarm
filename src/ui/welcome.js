function brand() {
  ctx($('logo'), () => {
    c.clearRect(0, 0, 1000, 310);
    sprout(496, 80, 3);
    for (let i of [-1, 1]) {
      let x = 500 + 300 * i;
      poly('#a94521', x, 211, x + i * 82, 196, x + i * 58, 235, x + i * 84, 274, x, 280);
    }
    box(189, 195, 622, 86, '#873b21', 24);
    box(189, 188, 622, 85, '#dc6729', 24);
    box(197, 195, 606, 4, '#ffad43', 2);
    txt('LONG CỐC  •  PHÚ THỌ', 500, 232, 42, '#fff2bc', '#96381a', 5);
    for (let [y, k, w] of [
      [151, '#244527', 32],
      [139, '#29582e', 30],
      [135, '#53973c', 17],
      [130, '#593518', 10],
    ])
      txt('CHE FARM', 500, y, 134, grad(49, 176, '#fffdec', '#fff0ac', '#ffc850'), k, w, 'B');
  });
}
function playerName(value) {
  const name = value.normalize('NFC').trim().replace(/\s+/g, ' ');
  return /^[\p{L}\p{N} _-]{1,16}$/u.test(name) && /[\p{L}\p{N}]/u.test(name) ? name : '';
}
function validNameInput(input) {
  const name = playerName(input.value);
  input.setCustomValidity(name ? '' : 'Nhập 1–16 chữ cái, chữ số, dấu cách, - hoặc _.');
  if (!name) input.reportValidity();
  return name;
}
function createPlayer() {
  const name = validNameInput($('nickname'));
  if (!name) return;
  S.name = name;
  S.sharing = villageOnline && $('shareGarden').checked;
  start();
}
function choose() {
  let html = '';
  [
    ['Nhân vật', 'Cô gái', 'Chàng trai'],
    ['Kiểu tóc', 'Tóc mái', 'Mái lệch', 'Hai búi'],
    ['Khuôn mặt', 'Mắt tròn', 'Cười tít', 'Đeo kính'],
    ['Màu da', ...skins],
  ].forEach(
    ([a, ...v], i) =>
      (html +=
        '<div class="row"><label>' +
        a +
        '</label>' +
        v
          .map(
            (b, j) =>
              '<button type="button" aria-label="' +
              (i == 3 ? a + ' ' + (j + 1) : b) +
              '" aria-pressed="' +
              (S.looks[i] === j) +
              '" class="' +
              (S.looks[i] == j ? 'sel' : '') +
              '" onclick="S.looks[' +
              i +
              ']=' +
              j +
              ';choose()">' +
              (i == 3 ? '<span class="swatch" style="background:' + b + '"></span>' : b) +
              '</button>',
          )
          .join('') +
        '</div>'),
  );
  $('choices').innerHTML = html;
}
function opening() {
  let rect = $('create').getBoundingClientRect(),
    wide = H <= 510,
    y = wide ? H * 0.87 : rect.top - H * 0.035,
    x = wide ? W * 0.74 : W / 2,
    z = min((y - $('logo').getBoundingClientRect().bottom) / 188, W / 285, 1.85),
    height = y * 0.98;
  back(height);
  box(0, height - 4, W, H - height + 4, grad(height, H, '#94c74b', '#498a31'));
  seed = 1;
  for (let j = 0; j < 6 + W / 250; j++)
    for (let i = -1; i < W / 115 + 1; i++) {
      let a = i * 115 + R() * 66,
        b = y + 32 + j * 64 - abs(a - x) * 0.42;
      if (abs(a - x) < 95 * z && b < y + 45) continue;
      c.drawImage(bush, a - 92, b - 87, 190, 125);
      sprout(a, b - 55, 0.9);
    }
  at(x, y, max(0.25, z), () => {
    e(0, 4, 111, 22, '#995127');
    e(0, 0, 112, 22, '#dd9f4c');
    e(0, -4, 112, 22, '#aecf39');
    e(0, -6, 105, 19, '#d6ea60');
    for (let i = 0; i < 24; i++) {
      let a = (R() * 50 + 55) * (i % 2 ? 1 : -1),
        b = R() * 21 - 13;
      leaf(a, b, R() * 0.68, R() * 2 - 1, '#67a12c');
      if (i % 3 == 0) flower(a, b - 5, 3, i % 2 ? '#fff9cd' : '#ff9345');
    }
    person(0, 0, 1);
  });
  for (let i = 0; i < 12; i++) {
    let a = (i * 151 + t * 12) % W,
      b = height * (0.4 + 0.4 * sin(i * 121)) + sin(t + i) * 6;
    e(a, b, 2, 2, '#fff9b9');
  }
}
function back(h) {
  let w = max(W, h * 3.33),
    x = (W - w) / 2 + (S.started ? (720 - cam.x) * 0.09 : 0);
  x = clamp(x, W - w, 0);
  c.drawImage(sky, x, 0, w, h);
  c.globalAlpha = 0.73;
  for (let i = 0; i < 6; i++)
    cloud(
      ((((i * 339 + t * 6) % 2200) - 100) * w) / 2000 + x,
      (0.16 + (i % 3) * 0.082) * h,
      h / 615,
    );
  c.globalAlpha = 1;
}
