// Trạm 5 gộp phân loại và đóng gói. Chỉ số 4 dành cho bản lưu cũ.
function build(i) {
  if (S.sites[i] || S.chapter < gates[i]) return;
  if (!pay(costs[i], { 12: needs(i) })) return;
  S.sites[i] = S.clock + 5;
  dirty++;
  closeP();
  focusAt(...places[i], false);
}
function queue(i, auto = false) {
  let q = S.q[i],
    j = inputs[i],
    k = S.bins[j][0];
  if (!built(i)) return;
  let why =
    q.length >= 2 + S.levels[i]
      ? 'Hàng chờ đầy'
      : full(outputs[i])
        ? 'Ngăn ra đã đầy'
        : k == null
          ? 'Thiếu ' + names[j]
          : '';
  if (why) {
    if (!auto) say(why);
    return;
  }
  take(j, k);
  if (i == 5) k = S.tea * 2 + (k % 2);
  q.push({ left: pace(i), total: pace(i), k });
  dirty++;
}
function collect(i, auto = false) {
  let j = outputs[i],
    n = 0;
  while (ready(i) && !full(j)) {
    let o = S.q[i].shift();
    add(j, 1, o.k);
    S.made[j]++;
    if (auto) S.output[1]++;
    S.xp += 5;
    n++;
  }
  if (n) {
    if (!auto) fly('+' + n, ...places[i], 20 + j);
    advance();
  } else if (!auto && full(j)) openP('stock');
}
