function person(x, y, z, a = S.looks, w = S.wear, walk = false, flip = 1, job = null, phase = 0) {
  at(x, y, z, () => {
    c.scale(flip, 1);
    let [girl, h, f, d] = a,
      skin = skins[d],
      hair = hairs[h],
      cloth = shirts[w[0]],
      step = walk ? sin(t * 12) * 6 : 0;
    e(0, 0, 36, 8, '#20422755');
    for (let i of [-1, 1]) {
      box(i * 11 - 9, -35 + step * i, 18, 30, pants[w[1]], 7);
      box(i * 12 - 11, -13 + step * i, 23, 13, ['#512820', '#232035', '#b7432b'][w[4]], 6);
      box(i * 12 - 10, -5 + step * i, 21, 4, '#d28949', 2);
    }
    let bend = job ? sin(PI * phase) : 0;
    c.translate(6 * bend, -abs(step) * 0.45 + sin(t * 3) * 1.4 + 9 * bend);
    c.rotate(0.115 * bend);
    box(-41, -70, 57, 49, '#935024', 10);
    for (let j = 0; j < 6; j++) line('#e7a44f', 4, -39, -64 + j * 7, -18, -63 + j * 7);
    for (let j = 0; j < 5; j++) leaf(-32, -62, 0.82, j * 0.52 - 1.6, j % 2 ? '#469132' : '#9ccf35');
    if (!girl || h == 2)
      for (let i of [-1, 1]) {
        e(i * 33, -84, 15, 31, hair);
        if (h == 2) {
          e(i * 44, -97, 13, 20, hair);
          flower(i * 40, -105, 5, '#ffb64d');
        }
      }
    for (let i of [-1, 1])
      if (!job || i < 0)
        at(
          i * 19,
          -63,
          1,
          () => {
            e(0, 27, 8, 10, skin);
            box(-9, 0, 18, 25, cloth, 7);
            box(-9, 18, 18, 5, '#ffffff66', 2);
          },
          -i * 0.38 + step * 0.045,
        );
    box(-23, -72, 46, 46, cloth, 11);
    box(-23, -35, 46, 8, '#0002', 3);
    line('#eead56', 5, -19, -68, 13, -30);
    for (let j = 0; j < 3; j++) e(0, -53 + 8 * j, 1.6, 1.6, '#ffdf99');
    if (w[3]) {
      let k = w[3] == 1 ? '#d7442a' : '#ffbd37';
      line(k, 9, -17, -65, 4, -56, 19, -64);
      poly(k, 3, -57, 24, -48, 16, -39);
    }
    if (w[2] != 1) e(0, -105, 69, 29, '#a45725');
    e(0, -107, 47, 45, hair);
    for (let i of [-1, 1]) e(i * 41, -91, 8, 10, skin);
    e(0, -97, 42, 37, grad(-126, -60, skin, skin, skin));
    for (let i of [-1, 1]) {
      e(i * 27, -83, 8, 4, '#f365506b');
      if (f == 1) line('#44231c', 3, i * 18 - 5, -91, i * 18, -95, i * 18 + 5, -91);
      else {
        e(i * 18, -93, 5, 7, '#351f19');
        e(i * 18 + 1, -96, 2, 2, '#fff');
        if (f == 2) eRing(i * 18, -93, 12, '#70402b', 2);
      }
      line(hair, 2.7, i * 18 - 4, -105, i * 18 + 3, -106);
    }
    if (f == 2) line('#70402b', 2, -6, -93, 6, -93);
    c.beginPath();
    c.moveTo(-6, -80);
    c.quadraticCurveTo(0, -73, 6, -80);
    c.lineWidth = 2.7;
    c.strokeStyle = '#873b28';
    c.stroke();
    if (!girl && h != 2) {
      for (let i of [-1, 1]) {
        e(i * 37, -74, 7, 17, hair);
        e(i * 37, -60, 6, 10, hair);
        flower(i * 37, -66, 3.4, '#f87641');
      }
    }
    e(-20, -122, 29, 14, hair, h == 1 ? -0.65 : -0.35);
    e(26, -121, 20, 12, hair, 0.58);
    if (h == 1) e(3, -120, 13, 10, hair);
    if (w[2] != 1) {
      e(0, -115, 70, 12, '#f2a747');
      poly(
        grad(-161, -112, '#fff2aa', '#ffd66a', '#e4a13a'),
        -70,
        -115,
        -5,
        -161,
        5,
        -161,
        70,
        -115,
      );
      for (let j = -4; j <= 4; j++) line('#b977292f', 1.6, 0, -159, j * 14, -114);
      e(0, -114, 67, 6, '#ffe38a');
      e(0, -160, 6, 3, '#b57530');
      if (w[2] == 2) flower(41, -121, 8, '#ff8062');
    }
    if (job) {
      let x = 37 + 14 * bend,
        y = -32 - 10 * bend + (job.a == 2 ? 12 * sin(phase * PI * 2) : 0);
      line(cloth, 18, 17, -54, x - 6, y - 3);
      line('#ffeeb3', 5, x - 11, y - 6, x - 14, y + 1);
      at(x + 9, y, 1.14, () => drawTool(job.a, phase), job.a == 2 ? -0.55 + 1.8 * bend : 0);
      e(x - 4, y, 8, 8, skin);
    }
  });
}
function eRing(x, y, r, k, w) {
  c.beginPath();
  c.arc(x, y, r, 0, PI * 2);
  c.strokeStyle = k;
  c.lineWidth = w;
  c.stroke();
}
function pet(x, y, id, z = 1) {
  at(x, y, z, () => {
    let k = ['', '#d98737', '#faeed2', '#ffd33d', '#fff6da', '#fff5da'][id];
    e(0, 0, 21, 6, '#0003');
    e(0, -13, 16, 13, k);
    if (id < 3)
      for (let i of [-1, 1])
        id == 1
          ? e(i * 16, -28, 7, 12, '#773e25', i * -0.3)
          : poly('#e6ac70', i * 8, -32, i * 17, -43, i * 17, -20);
    if (id == 4) flower(0, -38, 5, '#e44425');
    if (id == 5) {
      e(-9, -14, 6, 8, '#483630');
      for (let i of [-1, 1]) e(i * 16, -32, 9, 5, '#865336');
    }
    e(0, -24, 16, 14, k);
    for (let i of [-1, 1]) e(i * 7, -25, 2, 3, '#35221c');
    e(0, -19, id >= 3 ? 5 : 3, 3, id == 5 ? '#e7a085' : id >= 3 ? '#ed8526' : '#502e25');
  });
}
