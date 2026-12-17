function newOrder(idx) {
  let type = idx == 0 ? 0 : S.types[(S.serial + idx) % S.types.length],
    count = idx + 1;
  return { type, count, id: ++S.serial, end: S.clock + 120 + idx * 60, name: order[idx][2] };
}
function renew() {
  for (let j = 0; j < 3; j++)
    if (!S.orders[j] || S.orders[j].end <= S.clock) {
      S.orders[j] = newOrder(j);
      dirty++;
    }
}
function orderInfo(o) {
  let list = S.bins[6]
    .filter((k) => floor(k / 2) == o.type)
    .sort((a, b) => b - a)
    .slice(0, o.count);
  return {
    list,
    money:
      round(list.reduce((v, k) => v + unitPrice(6, k), 0) * 1.6) +
      (o.count - list.length) * round(unitPrice(6, 2 * o.type + 1) * 1.6),
  };
}
function dispatch(i, id) {
  let o = S.orders[i],
    idx = S.trucks.indexOf(null);
  if (!o || o.id != id || sec(o.end) < 16) return say('Đơn đã hết thời gian giao');
  if (idx < 0) return say('Xe đang bận');
  let { list, money } = orderInfo(o);
  if (list.length < o.count) return say('Thiếu gói đúng loại');
  if (!pay(0, { 12: 1 })) return;
  list.forEach((k) => take(6, k));
  S.trucks[idx] = { name: o.name, money, end: S.clock + 15 };
  S.orders[i] = newOrder(i);
  dirty++;
}
