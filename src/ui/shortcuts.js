function shortcut(i) {
  const panel = () => building(i);
  if (sites.includes(i) && !built(i)) {
    if (S.sites[i] > 0) return [sec(S.sites[i]) + 's', panel];
    return S.chapter >= gates[i] ? ['Xây', panel, true] : ['Bước ' + gates[i], panel];
  }
  if (i < 6) {
    let j = outputs[i],
      n = ready(i);
    if (full(j)) return ['Kho đầy', () => openP('stock'), true];
    if (n) return ['Thu ×' + n, () => collect(i), true];
    if (S.q[i].length) return [S.q[i].length + ' mẻ · ' + Math.ceil(S.q[i][0].left) + 's', panel];
    if (S.stock[inputs[i]]) return ['Chạy mẻ', () => queue(i), true];
    return [['Làm héo', 'Sao chè', 'Vò chè', 'Sấy chè', '', 'Gói chè'][i], panel];
  }
  if (i === 8)
    return S.water >= 16
      ? ['Đầy nước', panel]
      : [
          'Múc nước',
          () => {
            if (!S.jobs.some((j) => j.a === 3)) S.jobs.push({ i: -1, a: 3 });
          },
          true,
        ];
  if (i === 9 || i === 10) {
    const j = i - 9,
      v = S.animals[j];
    if (!v) return ['Xây chuồng', panel];
    if (v < 0) return ['Cho ăn', panel, true];
    if (sec(v)) return [sec(v) + 's', panel];
    return [
      j ? 'Thu sữa' : 'Thu trứng',
      () => {
        if (S.animals[j] > 0 && !sec(S.animals[j])) {
          S.animals[j] = -1;
          add(7 + j);
          S.xp += 4;
          fly('+1', ...places[i], 7);
        }
      },
      true,
    ];
  }
  if (i === 7) return ['Bày hàng', panel, true];
  if (i === 12) return ['Giao đơn', panel, true];
  return [
    { 6: 'Nâng cấp', 11: 'Xem kho', 13: S.chapter < 9 ? 'Bước 9' : 'Pha trà', 14: 'Ghé thăm' }[i],
    panel,
  ];
}
function drawSign(i, name, x, y, size) {
  const z = cam.z,
    [action, , active] = shortcut(i);
  const textSize = min(size, clamp(z * 17, 8, 13));
  c.font = textSize + 'px N';
  const compact = draft || (!active && z < 1 && !/\d+s/.test(action));
  let w = Math.ceil(max(c.measureText(name).width, compact ? 0 : c.measureText(action).width) + 10);
  let row = textSize + 5;
  x = clamp(x, w / 2 + 1, W - w / 2 - 1);
  y = sy(places[i][1]) + 2;
  if (compact) {
    box(x - w / 2, y, w, row, '#684123e8', 8);
    txt(name, x, y + row / 2, textSize, '#fff4cd');
    if (!draft) {
      const [cx, cy] = point(x, y + row / 2);
      spots.unshift({ x: cx, y: cy, w: w / 2 / z, h: row / 2 / z, fn: () => building(i) });
    }
    return;
  }
  const h = row * 2;
  box(x - w / 2, y - 2, w, h + 1, '#63371d', 9);
  box(x - w / 2 + 1, y + row - 3, w - 2, row + 1, active ? '#447424' : '#ffebba', [1, 1, 8, 8]);
  txt(name, x, y + row / 2 - 2, textSize, '#fff8d6');
  txt(action, x, y + row * 1.5 - 2, textSize, active ? '#fffbda' : '#6d4021');
  let [cx, cy] = point(x, y + row * 1.5 - 2);
  spots.unshift({
    x: cx,
    y: cy,
    w: w / 2 / z,
    h: (row * 0.55) / z,
    fn: () => {
      tick();
      const next = shortcut(i);
      if (next[0] === action) next[1]();
      else building(i);
      advance();
      hud();
      save();
    },
  });
  spots.unshift({
    x: cx,
    y: cy - row / z,
    w: w / 2 / z,
    h: (row * 0.45) / z,
    fn: () => building(i),
  });
}
