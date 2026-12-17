function icon(i, x, y, size) {
  at(x, y, size / 40, () => {
    let ink = '#7f4323',
      gold = '#ffbe26',
      green = '#6ebc3a',
      red = '#e35c37',
      paper = '#fff3c5';
    if (i === 43) {
      for (let k = 0; k < 4; k++)
        at(
          0,
          0,
          1,
          () => {
            line(ink, 4, 0, 0, 0, -15);
            poly(ink, -7, -10, 0, -19, 7, -10);
          },
          (k * PI) / 2,
        );
    } else if (i >= 40 && i <= 42) {
      at(i == 41 ? -4 : 0, i == 42 ? 9 : 0, i == 41 ? 0.58 : 0.87, () => drawTool(i - 40, 0));
    } else if (i == 0) {
      e(0, 1, 16, 17, ink);
      e(0, -1, 15, 15, gold);
      eRing(0, -1, 11, '#ffed71', 3);
      txt('₫', 0, 0, 19, '#bf6716');
    } else if (i == 1) {
      poly('#2589c4', 0, -19, -11, -1, 11, -1);
      e(0, 5, 12, 13, '#2589c4');
      e(-1, 3, 10, 11, '#4ecdf2');
      e(-5, 3, 3, 5, 'white', 0.4);
    } else if (i == 2) {
      poly(ink, -3, -18, 13, -18, 6, -4, 15, -4, -8, 20, -5, 5, -15, 5);
      poly(gold, -2, -16, 10, -16, 3, -2, 11, -2, -5, 14, -2, 3, -12, 3);
    } else if (i == 3 || i == 15) {
      box(-14, -16, 28, 34, '#a25427', 5);
      box(-11, -13, 22, 27, paper, 2);
      box(-7, -19, 14, 8, '#d9923c', 3);
      for (let j = 0; j < 3; j++) line('#bc7f3d', 2, -5, -5 + j * 7, 6, -5 + j * 7);
      if (i == 3) line('#5da538', 4, -8, 2, -3, 7, 10, -5);
    } else if (i == 4) {
      eRing(0, -6, 13, '#dc8620', 4);
      box(-3, 1, 6, 13, ink);
      box(-11, 12, 22, 6, ink, 2);
      box(-11, -15, 22, 21, gold, 9);
      txt('★', 0, -4, 17, '#fff3b4');
    } else if (i == 8) {
      poly(
        '#3789b1',
        -7,
        -15,
        -18,
        -6,
        -13,
        2,
        -10,
        0,
        -10,
        15,
        10,
        15,
        10,
        0,
        13,
        2,
        18,
        -6,
        7,
        -15,
        0,
        -9,
      );
      line('#ffdf80', 2, -6, -14, 0, -9, 6, -14);
    } else if (i == 5)
      at(0, 29, 0.31, () => person(0, 0, 1, [1, 0, 0, 1], [i == 5 ? 1 : 2, 0, 0, 0, 0]));
    else if (i == 6) {
      e(0, 12, 5, 6, ink);
      e(0, -12, 4, 6, ink);
      box(-12, -13, 24, 25, gold, 10);
      box(-16, 6, 32, 7, '#d67d21', 3);
      e(-6, -5, 3, 5, paper);
    } else if (i == 7) {
      box(-15, -9, 30, 26, red, 3);
      box(-18, -10, 36, 8, '#bd3828', 3);
      box(-4, -10, 8, 27, gold);
      eRing(-6, -12, 5, gold, 4);
      eRing(6, -12, 5, gold, 4);
    } else if (i == 9 || i == 14) at(0, 13, 0.21, () => house(i == 9 ? red : '#259399', ink));
    else if (i == 10) {
      e(0, 11, 16, 6, ink);
      sprout(0, 11, 0.95);
    } else if (i == 11) {
      line(ink, 8, -10, 15, 9, -12);
      line('#788b86', 12, 0, -15, 15, -4);
    } else if (i == 12) {
      for (let j = 0; j < 8; j++) at(0, 0, 1, () => box(-4, -18, 8, 9, '#4a7068', 2), (j * PI) / 4);
      eRing(0, 0, 10, '#5c938d', 7);
      eRing(0, 0, 6, ink, 2);
    } else if (i == 13) at(0, 0, 0.86, () => bag(0, 0));
    else if (i == 16) at(0, 10, 0.27, () => truck(0, 0));
    else if (i == 17) {
      eRing(10, 0, 7, ink, 4);
      box(-16, -8, 26, 22, '#cf7741', 6);
      e(-3, -8, 13, 5, paper);
      e(-3, -8, 10, 3, green);
      leaf(0, -9, 0.42, 0.7);
    } else if (i == 19) {
      eRing(0, -6, 9, ink, 5);
      box(-14, -4, 28, 22, ink, 5);
      box(-12, -3, 24, 18, '#f9bd46', 4);
      e(0, 5, 3, 4, ink);
      line(ink, 3, 0, 6, 0, 10);
    } else if (i >= 20 && i <= 24) {
      for (let j = -1; j <= 1; j++)
        leaf(
          0,
          13,
          j ? 0.94 : 1.08,
          j * 0.82,
          ['#68ba29', '#8a9c39', '#647530', '#61512f', '#373926'][i - 20],
        );
    } else if (i == 26 || (i >= 30 && i <= 34)) {
      at(0, 0, 0.94, () => {
        bag(0, 0);
        if (i >= 30) {
          box(-14, -14, 28, 27, colors[i - 30], 2);
          if (i < 33) sprout(0, 8, 0.45);
          else flower(0, 0, 6, '#fff2c1');
        }
      });
    } else if (i == 27) {
      crate(0, 13);
    } else if (i == 28) {
      line('#38632b', 6, -14, 0, 13, 0, 2, -11);
      line('#38632b', 6, 13, 0, 2, 11);
    } else if (i == 29) {
      e(0, 0, 17, 17, ink);
      e(0, 0, 14, 14, paper);
      line(ink, 3, 0, -10, 0, 0, 7, 4);
    } else if (i == 36) {
      poly(gold, -19, 16, 0, -18, 19, 16);
      txt('!', 0, 5, 22, ink);
    } else if (i == 37) txt('✓', 0, 1, 28, ink);
    else if (i == 38) for (let j = -1; j <= 1; j++) line(ink, 4, -12, 9 * j, 12, 9 * j);
    else if (i == 39) {
      eRing(0, 0, 12, ink, 3);
      for (let j = -1; j <= 1; j += 2) {
        line(ink, 3, 0, j * 8, 0, j * 17);
        line(ink, 3, j * 8, 0, j * 17, 0);
      }
    } else if (i == 18) {
      line(ink, 6, -13, 16, 2, 0);
      line('#799094', 6, 0, 0, 11, -3, 13, -11, 6, -16, -8, -15);
    }
  });
}
function ico(i, s = 32) {
  return (
    '<canvas width="80" height="80" style="width:' +
    s +
    'px;height:' +
    s +
    'px" data-i="' +
    i +
    '"></canvas>'
  );
}
function paintIcons(el) {
  el.querySelectorAll('[data-i]').forEach((a) => ctx(a, () => icon(+a.dataset.i, 40, 40, 74)));
}
