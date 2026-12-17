const prizes = [15, 60, 25, 100, 20, 45];
function preview() {
  let a = $('preview');
  if (!a || !mode) return;
  ctx(a, () => {
    c.clearRect(0, 0, 280, 190);
    if (mode == 'gift') {
      if (S.spin == date() && !spinEnd) spinning = prizes.indexOf(S.prize);
      let v = max(0, spinEnd - t);
      at(
        140,
        93,
        1,
        () => {
          for (let j = 0; j < 6; j++)
            at(
              0,
              0,
              1,
              () => {
                c.beginPath();
                c.moveTo(0, 0);
                c.arc(0, 0, 79, -PI / 2 - PI / 6, -PI / 2 + PI / 6);
                fill(['#f9b837', '#84af47', '#f7884d'][j % 3]);
                txt(prizes[j], 0, -54, 17, 'white');
              },
              (j * PI) / 3,
            );
          eRing(0, 0, 80, '#914525', 5);
          e(0, 0, 10, 10, '#fff5ac');
        },
        (-spinning * PI) / 3 - v * v * 2,
      );
      poly('#94321b', 128, 0, 152, 0, 140, 25);
      return;
    }
    if (mode == 'fish') {
      box(0, 0, 280, 150, '#67cfd6', 14);
      for (let i = 0; i < 15; i++) e((i * 73 + t * 10) % 280, i * 9, 16, 2, '#b9eae1');
      line('#865028', 6, 0, 136, 105, 16);
      if (fish) {
        let d = now() - fish,
          y = d >= 0 && d <= 2 ? 110 + sin(t * 26) * 7 : 76 + sin(t * 3) * 4;
        line('white', 1, 105, 16, 168, y);
        e(168, y, 8, 12, '#f34e25');
        box(160, y, 16, 4, 'white');
        $('bite').textContent =
          d < 0
            ? 'Chờ phao chìm…'
            : d <= 2
              ? 'Cá cắn! Kéo ngay!'
              : 'Cá đã bơi đi. Kéo cần để thử lại.';
      }
      return;
    }
    if (mode == 'house') {
      box(0, 0, 280, 150, '#ecb674', 10);
      box(0, 0, 280, 64, '#ffd892');
      for (let i = 0; i < 8; i++) line('#cf925c', 1, 0, 65 + i * 12, 280, 65 + i * 12);
      if (S.inside.includes(0)) e(140, 115, 84, 24, '#cf5740');
      if (S.inside.includes(1)) {
        box(109, 87, 62, 28, '#87421e', 6);
        e(140, 85, 42, 13, '#b76930');
        e(140, 77, 11, 9, '#fffee1');
      }
      if (S.inside.includes(2)) decor(239, 92, 2);
      person(66, 125, 0.54);
      return;
    }
    if (mode == 'neighbor') {
      c.drawImage(sky, 500, 150, 950, 450, 0, 0, 280, 100);
      box(0, 97, 280, 53, '#acd048');
      for (let i = 0; i < 3; i++) c.drawImage(bush, 102 + i * 50, 77 + i * 5, 79, 54);
      person(55, 133, 0.62, [neighbor % 2, neighbor, 0, 1], [neighbor, 0, 0, 1, 0]);
      return;
    }
    person(
      140,
      a.height - 7,
      mode == 'wear' ? 0.86 : 0.64,
      mode == 'wear' ? S.looks : [chapter() % 2, 1, 0, 1],
      mode == 'wear' ? S.wear : [chapter() % 4, 0, 0, 1, 0],
    );
    if (mode == 'wear' && S.pet) pet(210, 147, S.pet);
  });
}
