const left = [
    'Nhiệm vụ',
    'Thành tựu',
    'Nhân công',
    'Thông báo',
    'Quà mỗi ngày',
    'Tủ đồ',
    'Doanh nghiệp',
  ],
  bottom = [
    'Trồng trọt',
    'Xây dựng',
    'Máy móc',
    'Sản xuất',
    'Kho hàng',
    'Chợ',
    'Vận chuyển',
    'F&B',
  ],
  modes = [
    'quests',
    'ach',
    'staff',
    'news',
    'gift',
    'wear',
    'biz',
    'farm',
    'build',
    'factory',
    'production',
    'stock',
    'market',
    'ship',
    'food',
  ];
function ib(i, label, fn, value = '', green = false) {
  return (
    '<button class="ib ' +
    (green ? 'green' : '') +
    '" aria-label="' +
    label +
    '" data-tip="' +
    label +
    '" onclick="run(' +
    (actions.push(fn) - 1) +
    ')">' +
    ico(i, 27) +
    value +
    '</button>'
  );
}
function pathLine(i) {
  return i < 6
    ? lineP(
        ico(20 + inputs[i]) +
          amount(inputs[i], 1) +
          '　→　' +
          ico(20 + outputs[i]) +
          amount(outputs[i], 1),
      )
    : lineP(ico(26) + ' → ' + ico(i == 7 ? 13 : 16));
}
function siteIcon(i) {
  return i < 6 ? 20 + outputs[i] : i == 7 ? 13 : 16;
}
function renewTypes() {
  if (S.orders.length) {
    let n = S.types.length;
    S.orders[1] = newOrder(1);
    S.orders[1].type = S.tea;
  }
}
function travel() {
  setTool(-1);
  let n = S.chapter;
  if (n < 3) {
    let k = S.plots.findIndex(
      (p, i) => i < S.land * 6 && (n == 0 ? !p : n == 1 ? p && !p.wet : p?.g >= 24),
    );
    if (k < 0 && n == 2) k = S.plots.findIndex((p) => p?.wet);
    if (k < 0) k = S.plots.findIndex(Boolean);
    if (n == 1 && !S.water) return visit(8);
    closeP();
    focusAt(...plot(max(0, k)), true);
    setTool(n === 2 && !S.plots[k]?.wet && S.plots[k]?.g < 24 ? 1 : n);
    return;
  }
  if (n < 10) {
    let j = sites[n - 3];
    if (j < 6 && built(j) && !S.q[j].length && !S.stock[inputs[j]]) {
      let pos = chain.indexOf(j) - 1;
      while (pos >= 0 && !S.q[chain[pos]].length && !S.stock[inputs[chain[pos]]]) pos--;
      if (pos < 0) {
        closeP();
        let k = S.plots.findIndex((p) => p && p.g == 24);
        if (k < 0) k = S.plots.findIndex(Boolean);
        if (k < 0) k = 0;
        let p = S.plots[k];
        focusAt(...plot(k), true);
        setTool(!p ? 0 : p.g >= 24 || p.wet ? 2 : 1);
        return;
      }
      j = chain[pos];
    }
    if (j < 6 && built(j) && full(outputs[j])) {
      focusAt(...places[11]);
      openP('stock');
      return;
    }
    closeP();
    focusAt(...places[j]);
    if (j >= 7) building(j);
    return;
  }
  if (n == 10 || n == 13) {
    focusAt(...plot((n == 10 ? 6 : 12) + 1), true);
    openP('land');
  } else if (n == 11) visit(chain.find((j) => S.levels[j] == S.lv) || 0);
  else openP('build');
}
function keyBtn(i, v, cmd, value = '') {
  return (
    '<button aria-label="' +
    v +
    '" data-tip="' +
    v +
    '" onclick="' +
    cmd +
    '">' +
    ico(i, 29) +
    value +
    '</button>'
  );
}
function setup() {
  $('village').hidden = !villageOnline;
  for (const [id, names, offset] of [
    ['side', left, 0],
    ['bar', bottom, left.length],
  ]) {
    const group = $(id);
    group.innerHTML = names
      .map((name, j) =>
        keyBtn(
          3 + offset + j,
          name,
          "openP('" + modes[offset + j] + "')",
          id === 'bar' ? '<span>' + name.replace(' ', '<br>') + '</span>' : '',
        ),
      )
      .join('');
    paintIcons(group);
  }
  $('side').firstChild.id = 'questBtn';
  $('side').children[2].id = 'staffBtn';
  $('extras').innerHTML =
    keyBtn(43, 'Sắp xếp', 'arrangeMode()') + keyBtn(38, 'Thêm', "openP('more')");
  paintIcons($('extras'));
}
function hud() {
  updateLesson(true);
  if (villageOnline) villageHud();
  if (menuOpen) drawHands();
  const today = new Date();
  const info = [
    today.getDate() + '/' + month(),
    today.toTimeString().slice(0, 5),
    ['Đông', 'Xuân', 'Hạ', 'Thu'][floor((month() % 12) / 3)],
    weather[S.weather],
  ].join(' • ');
  if ($('weather').textContent !== info) $('weather').textContent = info;
  const q = tasks()[S.chapter];
  const objective = q ? (completed() ? 'Nhận thưởng · ' : '› ') + q[0] : 'Long Cốc đã hồi sinh';
  if ($('objective').textContent !== objective) $('objective').textContent = objective;
  const k = [S.gold, S.en, S.xp, S.water, S.wear].join('-');
  if ($('top').dataset.k != k) {
    $('top').dataset.k = k;
    $('top').innerHTML =
      '<button data-tip="Nhân vật • Cấp ' +
      level() +
      ' • ' +
      S.xp +
      ' XP" aria-label="Nhân vật" onclick="showHands()" id="face"><canvas style="width:31px;height:31px" width="80" height="80"></canvas>' +
      level() +
      '<div class="meter"><i style="width:' +
      (level() == 12 ? 100 : (S.xp % 40) * 2.5) +
      '%"></i></div></button>' +
      [0, 1, 2]
        .map((v, j) =>
          keyBtn(
            v,
            ['Vàng', 'Nước', 'Năng lượng'][j],
            "openP('" + ['biz', 'well', 'rest'][j] + "')",
            [S.gold, S.water, S.en][j],
          ),
        )
        .join('');
    paintIcons($('top'));
    ctx($('face').firstChild, () => person(40, 114, 0.68));
  }
  $('questBtn').classList.toggle('claim', completed());
  const duty = roles.filter((_, j) => onDuty(j)).length;
  $('staffBtn').dataset.count = duty || '';
  $('staffBtn').dataset.tip = duty ? 'Nhân công · ' + duty + ' ca' : 'Nhân công';
}
function setTool(a) {
  closeMenu();
  tool = a;
  $('ring').innerHTML = '';
  $('tools').innerHTML =
    a < 0
      ? ''
      : [10, 1, 18]
          .map((v, j) => keyBtn(v, ['Gieo', 'Tưới', 'Hái'][j], 'setTool(' + j + ')'))
          .join('') + '<button onclick="setTool(-1)">×</button>';
  paintIcons($('tools'));
  if (a >= 0) $('tools').children[a].className = 'green';
  if (S.showTutorial) updateLesson(true);
}

let hold,
  blocked = null;
function tooltip(el) {
  let r = el.getBoundingClientRect(),
    a = $('tip');
  a.textContent = el.dataset.tip;
  a.hidden = false;
  a.style.left = clamp(r.x + r.width / 2, 86, W - 86) + 'px';
  a.style.top = (r.y < 65 ? r.bottom + 7 : r.y - 39) + 'px';
}
document.addEventListener('pointerover', (e) => {
  let a = e.target.closest('[data-tip]');
  if (a && !a.closest('#bar') && e.pointerType == 'mouse') tooltip(a);
});
function hideTip() {
  clearTimeout(hold);
  $('tip').hidden = true;
}
document.addEventListener('pointerout', hideTip);
document.addEventListener('pointerdown', (e) => {
  blocked = null;
  let a = e.target.closest('[data-tip]');
  if (a)
    hold = setTimeout(() => {
      tooltip(a);
      blocked = a;
    }, 470);
});
document.addEventListener('pointerup', hideTip);
document.addEventListener('pointercancel', hideTip);
document.addEventListener(
  'click',
  (e) => {
    hideTip();
    if (blocked && blocked.contains(e.target)) {
      e.stopPropagation();
      blocked = null;
    }
  },
  true,
);
let mapTouch = false;
document.addEventListener('pointerdown', (e) => (mapTouch = e.target === cv), true);
document.addEventListener(
  'click',
  (e) => {
    if (mapTouch && e.detail > 0 && e.target !== cv) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  },
  true,
);

function building(i) {
  openP(
    i < 6
      ? 'machine'
      : ['house', 'market', 'well', 'animal', 'animal', 'stock', 'ship', 'food', 'neighbor'][i - 6],
    i == 9 || i == 10 ? i - 9 : i,
  );
}
