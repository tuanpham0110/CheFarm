// Mỗi mẻ có mã 2 × chỉ số loại chè + chất lượng (1 non, 0 già).
function say(v) {
  $('toast').textContent = v;
  $('toast').hidden = false;
  clearTimeout(notice);
  notice = setTimeout(() => ($('toast').hidden = true), 2300);
}
function log(v) {
  S.log.unshift(v);
  S.log.length = min(S.log.length, 25);
}
function gain(n, msg = '') {
  S.gold += n;
  S.xp += 5;
  let a = msg + ' +' + n + ' vàng';
  log(a);
  say(a);
  fly('+' + n, hero.x, hero.y - 55, 0);
}

function add(i, n = 1, k = 1) {
  S.stock[i] += n;
  if (i < 7) for (let j = 0; j < n; j++) S.bins[i].push(k);
  if (!S.seen.includes(i)) S.seen.push(i);
  dirty++;
}
function take(i, k) {
  let b = S.bins[i],
    idx = b.indexOf(k);
  if (idx < 0) return false;
  b.splice(idx, 1);
  S.stock[i]--;
  dirty++;
  return true;
}

function pay(g = 0, items = {}, energy = 0) {
  if (S.gold < g) {
    say('Thiếu ' + (g - S.gold) + ' vàng');
    return false;
  }
  if (S.en < energy) {
    say('Thiếu sức • Chạm tia sét để nghỉ');
    return false;
  }
  for (let i in items)
    if (S.stock[i] < items[i]) {
      say('Cần ' + amount(+i, items[i]) + ' ' + names[i]);
      return false;
    }
  S.gold -= g;
  S.en -= energy;
  for (let i in items) {
    S.stock[i] -= items[i];
    if (+i < 7) S.bins[i].splice(0, items[i]);
    dirty++;
  }
  return true;
}
