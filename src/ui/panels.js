let actions = [],
  fish = 0,
  spinning = 0,
  spinEnd = 0,
  neighbor = 0;
function btn(label, fn, on = false) {
  return (
    '<button class="' +
    (on ? 'green' : '') +
    '" onclick="run(' +
    (actions.push(fn) - 1) +
    ')">' +
    label +
    '</button>'
  );
}
function run(i) {
  tick();
  let old = mode,
    scroll = $('panel').scrollTop;
  actions[i]();
  advance();
  save();
  hud();
  if (mode && mode == old) {
    drawP();
    $('panel').scrollTop = scroll;
  }
}
function openP(m, i = 0) {
  if (visiting()) return;
  hideChat();
  closeMenu();
  if (m == 'quests' && S.chapter >= 14) guide = null;
  let idx = { market: 7, ship: 12, machine: i }[m];
  if (idx != null && !built(idx)) {
    i = idx;
    m = 'site';
  }
  mode = m;
  selected = i;
  $('ring').innerHTML = '';
  $('veil').hidden = false;
  drawP();
  $('panel').scrollTop = 0;
  if (m === 'village') syncVillage();
}
function closeP() {
  hideTip();
  mode = '';
  $('veil').hidden = true;
  fish = 0;
}
function jump(i) {
  closeP();
  focusAt(...places[i], false);
}
function buy(g, fn, it = {}) {
  if (pay(g, it)) {
    fn();
    say('Đã mua • −' + g + ' vàng');
  }
}
function visit(i) {
  jump(i);
  building(i);
}
function lineP(a) {
  return '<div class="line">' + a + '</div>';
}
function timer(a) {
  if (!sec(a)) return 'Xong';
  return '<span data-end="' + a + '">' + sec(a) + ' giây</span>';
}
function drawP() {
  actions = [];
  let h = '',
    title = '',
    i = selected,
    b = btn,
    go = (a, m, j) => b(a, () => openP(m, j)),
    link = (j) => b(labels[j] + '  ›', () => visit(j)),
    n = S.chapter,
    priceList = { 6: 58, 7: 14, 8: 18, 9: 24, 10: 105, 11: 99 };
  switch (mode) {
    case 'handbook':
      title = 'Hướng dẫn chơi';
      h = handbook();
      break;
    case 'village':
      title = 'Hội làng Long Cốc';
      h = villagePanel();
      break;
    case 'quests': {
      title = 'Nhiệm vụ';
      let list = tasks();
      if (n >= list.length) h = lineP('✓ Long Cốc đã hồi sinh') + go('Đơn mới', 'ship');
      list.slice(n, n + 3).forEach(([name, k, x, y], j) => {
        let ok = x >= y && !j;
        h +=
          '<div class="task ' +
          (j ? 'later' : '') +
          '">' +
          ico(k, 35) +
          '<div>' +
          name +
          ' · ' +
          min(x, y) +
          '/' +
          y +
          '<div class="meter"><i style="width:' +
          min(100, (x / y) * 100) +
          '%"></i></div>' +
          ico(0, 19) +
          ' 35　' +
          ico(4, 19) +
          ' 20 XP</div>' +
          (j
            ? ico(19, 28)
            : ib(ok ? 7 : 28, ok ? 'Nhận thưởng' : 'Đi tới', ok ? claim : travel, '', true)) +
          '</div>';
      });
      if (S.showTutorial && n < 4)
        h += lineP(
          completed()
            ? 'Chạm nút xanh ở nhiệm vụ đầu để nhận 35 vàng và 20 XP.'
            : 'Chạm nút xanh để đi tới nơi làm nhiệm vụ.',
        );
      h += go('Hướng dẫn chơi', 'handbook');
      break;
    }
    case 'site': {
      title = labels[i];
      let need = needs(i),
        g = gates[i],
        wait = S.sites[i];
      if (built(i)) {
        h = ib(siteIcon(i), 'Mở', () => building(i), 'Mở', true);
        break;
      }
      h = pathLine(i);
      if (wait > 0) {
        h += lineP(ico(11) + timer(wait));
        break;
      }
      h += lineP(
        ico(3, 25) +
          ' ' +
          tasks()[g - 1][0] +
          ' ' +
          (n >= g ? '✓' : '') +
          '<br>' +
          ico(0, 24) +
          ' ' +
          costs[i] +
          (need ? '　' + ico(27, 24) + ' ' + S.stock[12] + '/' + need : '') +
          '　' +
          ico(29, 22) +
          ' 5 s',
      );
      h +=
        n < g
          ? ib(3, 'Nhiệm vụ', () => openP('quests'), 'Nhiệm vụ', true)
          : ib(11, 'Xây', () => build(i), 'Xây', true);
      if (need && !S.stock[12])
        h += ib(27, 'Mua 1 gỗ', () => buy(8, () => add(12)), '＋1　' + ico(0, 20) + ' 8');
      break;
    }
    case 'farm':
      title = 'Trồng trọt';
      h =
        (S.jobs.length
          ? b('Dừng việc • ' + S.jobs.length, () => {
              stopWork();
              closeP();
            })
          : '') +
        lineP('Chạm nhân vật để làm ô gần nhất. Chọn công cụ dưới đây để quét nhiều ô.') +
        '<div class="row">' +
        ['Gieo • 3 vàng', 'Tưới', 'Hái']
          .map((v, j) =>
            ib(
              [40, 41, 42][j],
              v,
              () => {
                closeP();
                setTool(j);
              },
              j ? '' : '3 ' + ico(0, 16),
            ),
          )
          .join('') +
        '</div>' +
        lineP(ico(20) + ' Búp non • 45 giây<br>' + ico(21) + ' Lá già • −35%') +
        link(8) +
        go('Thêm luống', 'land');
      break;
    case 'production':
    case 'factory':
    case 'build': {
      title = mode == 'build' ? 'Xây dựng' : 'Dây chuyền chè';
      if (mode === 'build') h += ib(43, 'Di chuyển nhà', arrangeMode, 'Sắp xếp nhà', true);
      for (let j of mode == 'build' ? sites : chain)
        h += ib(
          siteIcon(j),
          labels[j],
          () => visit(j),
          labels[j] +
            '　' +
            (built(j)
              ? j < 6
                ? '★ ' + S.levels[j]
                : '✓'
              : S.sites[j] > 0
                ? timer(S.sites[j])
                : ico(S.chapter >= gates[j] ? 11 : 19, 24)),
        );
      h += go('Giống và hương chè', 'types') + go('Mở đồi', 'land');
      if (mode == 'build') {
        h += link(6) + link(9) + link(10) + lineP('Trang trí • +5% giá bán mỗi món');
        decos.forEach(
          (v, j) =>
            (h += S.decor.includes(j)
              ? lineP(v + ' ✓')
              : b(v + ' • 45 vàng', () => buy(45, () => S.decor.push(j)))),
        );
      }
      break;
    }
    case 'types':
      title = 'Dòng chè';
      varieties.forEach((v, j) => {
        let got = S.types.includes(j);
        h += ib(
          30 + j,
          v,
          () => {
            if (got) {
              S.tea = j;
              renewTypes();
            } else if (level() >= unlock[j])
              buy(65 * j, () => {
                S.types.push(j);
                S.tea = j;
                renewTypes();
              });
            else say('Cần cấp ' + unlock[j]);
          },
          v +
            '　' +
            (got
              ? S.tea == j
                ? '✓'
                : ''
              : level() < unlock[j]
                ? ico(19, 20) + ' ' + unlock[j]
                : ico(0, 22) + ' ' + 65 * j),
          S.tea == j,
        );
      });
      h += link(5);
      break;
    case 'machine': {
      let q = S.q[i],
        j = inputs[i],
        out = outputs[i],
        lv = S.levels[i];
      title = labels[i] + ' • ' + lv + '/5';
      h =
        pathLine(i) +
        lineP(
          ico(20 + j, 25) +
            ' ' +
            S.stock[j] +
            '　' +
            ico(29, 22) +
            ' ' +
            pace(i) +
            ' s　' +
            ico(14, 24) +
            ' ' +
            S.stock[out] +
            '/' +
            cap(),
        );
      if (i == 5)
        h += ib(30 + S.tea, 'Chọn loại chè', () => openP('types'), varieties[S.tea] + '　›');
      if (full(out)) h += ib(36, 'Mở kho', () => openP('stock'), 'Đầy kho');
      if (ready(i)) h += ib(20 + out, 'Thu mẻ', () => collect(i), 'Thu × ' + ready(i), true);
      h +=
        '<div class="row">' +
        Array.from(
          { length: 2 + lv },
          (_, k) =>
            '<div class="slot">' +
            (q[k]
              ? ico(20 + out, 22) +
                '<br>' +
                (q[k].left
                  ? '<span data-job="' + i + '-' + k + '">' + Math.ceil(q[k].left) + 's</span>'
                  : '✓')
              : '＋') +
            '</div>',
        ).join('') +
        '</div>';
      const teaching = S.showTutorial && n === 3 && i === 0;
      if (teaching && completed())
        h += b('Mở nhiệm vụ để nhận thưởng', () => openP('quests'), true);
      else if (teaching && q.length && !ready(i))
        h += lineP('Đợi đồng hồ đếm xong rồi chọn Thu để cất chè héo vào kho.');
      h += ib(
        28,
        'Chạy máy',
        () => queue(i),
        'Chạy 1 mẻ',
        !ready(i) && !(teaching && (completed() || q.length)),
      );
      if (S.stock[out])
        h += ib(
          i == 5 ? 13 : 28,
          'Công đoạn tiếp',
          () => visit(i == 5 ? 7 : chain[chain.indexOf(i) + 1]),
          'Đến ' + labels[i == 5 ? 7 : chain[chain.indexOf(i) + 1]] + ' ›',
        );
      if (!S.stock[j]) h += i ? link(chain[chain.indexOf(i) - 1]) : go('Luống chè', 'farm');
      if (level() < 4) h += lineP(ico(19, 20) + ' Nâng máy • Cấp 4');
      else if (lv < 5)
        h += ib(
          12,
          'Nâng máy',
          () =>
            buy(lv * 55, () => {
              S.levels[i]++;
              S.lv = max(S.lv, S.levels[i]);
            }),
          '+1 ô · ' +
            pace(i) +
            ' → ' +
            Math.ceil(duration[i] * (1 - 0.14 * lv)) +
            ' s　' +
            ico(0, 21) +
            ' ' +
            lv * 55,
        );
      h += go('Kho chè', 'stock');
      break;
    }
    case 'stock': {
      title = 'Kho • ' + cap() + ' mẻ/ngăn';
      for (let j of [0, 1, 2, 3, 4, 6]) {
        let ks = [...new Set(S.bins[j])];
        h += lineP(
          ico(20 + j, 28) +
            ' ' +
            names[j] +
            '　' +
            S.stock[j] +
            '/' +
            cap() +
            ks
              .map(
                (k) =>
                  '<div class="sale">' +
                  (j == 6 ? teaName(k) : k % 2 ? 'Non' : 'Già') +
                  ' × ' +
                  S.bins[j].filter((v) => v == k).length +
                  ib(
                    0,
                    'Bán một mẻ',
                    () => {
                      if (take(j, k)) {
                        gain(unitPrice(j, k));
                        S.sales++;
                        if (j == 6 && built(7)) S.soldTea = true;
                      }
                    },
                    unitPrice(j, k),
                  ) +
                  '</div>',
              )
              .join(''),
        );
      }
      h += b('Thêm 4 chỗ mỗi ngăn • 90 vàng', () => buy(90, () => (S.capacity += 4)));
      for (let j = 7; j < 15; j++)
        if (S.stock[j] || j == 12 || j == 13) h += lineP(names[j] + ' × ' + S.stock[j]);
      h +=
        b('1 gỗ • 8 vàng', () => buy(8, () => add(12))) +
        b('1 đá • 12 vàng', () => buy(12, () => add(13)));
      if (S.stock[14])
        h += b('Mở thùng cũ • 2 gói', () => {
          if (S.stock[6] + 2 <= cap() && pay(0, { 14: 1 })) add(6, 2);
          else say('Cần 2 chỗ trống');
        });
      break;
    }
    case 'market':
      title = 'Chợ phiên';
      S.stall.forEach(
        (v, j) =>
          (h += v
            ? lineP(v.name + '　' + ico(0, 20) + v.money + '　' + timer(v.end))
            : ib(13, 'Bày hàng', () => openP('display', j), '＋ ' + (j + 1))),
      );
      h += go('Đơn hàng', 'ship') + link(13);
      break;
    case 'display':
      title = 'Bày hàng';
      for (let k of new Set(S.bins[6]))
        h += ib(
          30 + floor(k / 2),
          'Bày chè',
          () => {
            if (!S.stall[i] && take(6, k)) {
              S.stall[i] = { end: S.clock + 9 + i * 3, name: names[6], money: unitPrice(6, k) };
              openP('market');
            }
          },
          teaName(k) + '　' + ico(0, 20) + unitPrice(6, k),
        );
      if (!S.stock[6]) h += link(5);
      for (let j of [7, 8, 9, 10, 11])
        if (S.stock[j]) {
          let money = price(priceList[j]);
          h += b(names[j] + ' × ' + S.stock[j] + ' • ' + money, () => {
            if (!S.stall[i] && pay(0, { [j]: 1 })) {
              S.stall[i] = { end: S.clock + 10, name: names[j], money };
              openP('market');
            }
          });
        }
      h += go('Về chợ', 'market');
      break;
    case 'ship': {
      title = 'Đơn hàng';
      renew();
      h = lineP(
        ico(16) +
          ' ' +
          S.trucks.filter((v) => !v).length +
          '/' +
          S.trucks.length +
          '　' +
          ico(27) +
          ' ' +
          S.stock[12] +
          '　' +
          ico(29) +
          ' 15 s',
      );
      for (let v of S.trucks) if (v) h += lineP(v.name + ' • ' + timer(v.end));
      S.orders.forEach((o, j) => {
        let { money, list } = orderInfo(o);
        h +=
          '<div class="line">' +
          o.name +
          '　' +
          timer(o.end) +
          '<br>' +
          ico(30 + o.type) +
          ' ' +
          varieties[o.type] +
          ' ' +
          list.length +
          '/' +
          o.count +
          ib(
            16,
            'Đóng thùng và giao',
            () => dispatch(j, o.id),
            '1 ' + ico(27, 21) + ' → ' + ico(0, 21) + ' ' + money,
            list.length == o.count && sec(o.end) > 15,
          ) +
          '</div>';
      });
      h +=
        ib(27, 'Mua 1 gỗ', () => buy(8, () => add(12)), '＋1　' + ico(0, 20) + ' 8') +
        go('Chọn loại chè', 'types');
      if (S.trucks.length < 3)
        h += b('Thêm xe • ' + 100 * (S.trucks.length + 1) + ' vàng', () =>
          buy(100 * (S.trucks.length + 1), () => S.trucks.push(null)),
        );
      break;
    }
    case 'land':
      title = 'Đồi chè • ' + S.land + '/3';
      for (let j = 0; j < S.land; j++)
        h += ib(
          10,
          'Đồi ' + (j + 1),
          () => {
            closeP();
            focusAt(...plot(j * 6 + 1), true);
          },
          j + 1,
        );
      if (S.land < 3) {
        let lv = S.land == 1 ? 3 : 6;
        h += b(
          'Thêm 6 ô • Cấp ' + lv + ' • ' + lots[S.land] + ' vàng',
          () =>
            level() >= lv
              ? buy(lots[S.land], () => {
                  S.land++;
                  closeP();
                  homeCam();
                })
              : say('Cần cấp ' + lv),
          true,
        );
      }
      ['Thẳng hàng', 'So le', 'Vòng cung'].forEach(
        (a, j) =>
          (h += b(
            a,
            () => {
              S.layout = j;
              closeP();
            },
            S.layout == j,
          )),
      );
      break;
    case 'more':
      title = 'Nông trại';
      h =
        go('Hướng dẫn chơi', 'handbook') +
        go('Kho · ' + S.stock[0] + ' mẻ búp tươi · ' + S.stock[6] + ' gói chè', 'stock') +
        b(villageOnline ? 'Ghé vườn và đổi tên' : 'Đổi tên nhân vật', openGardens) +
        (villageOnline ? go('Hội làng Long Cốc', 'village') : '') +
        '<div class="row">' +
        [1, 5, 7, 8]
          .map((j, k) =>
            ib(
              j,
              ['Giếng', 'Nhân công', 'Quà', 'Tủ đồ'][k],
              () => openP(['well', 'staff', 'gift', 'wear'][k]),
              k ? '' : S.water,
            ),
          )
          .join('') +
        '</div><div class="row">' +
        [4, 6, 9, 17]
          .map((j, k) =>
            ib(j, ['Thành tựu', 'Thông báo', 'Doanh nghiệp', 'Quán'][k], () =>
              openP(['ach', 'news', 'biz', 'food'][k]),
            ),
          )
          .join('') +
        '</div>' +
        go('Sản xuất', 'factory') +
        go('Chợ phiên', 'market') +
        go('Giao đơn', 'ship') +
        go('Các loại chè', 'types') +
        go('Câu cá', 'fish') +
        link(14) +
        lineP(date() + ' • ' + new Date().toTimeString().slice(0, 5) + ' • ' + weather[S.weather]) +
        '<div class="row">' +
        b('−', () => {
          closeP();
          zoom(0.75);
        }) +
        b('＋', () => {
          closeP();
          zoom(1.4);
        }) +
        '</div>';
      break;

    case 'house':
      title = ['', 'Nhà mái rơm', 'Nhà mái ngói', 'Nhà sản xuất'][S.house];
      h = '<canvas id="preview" width="280" height="150"></canvas>';
      if (S.house < 3)
        h += b('Nâng nhà • ' + S.house * 90 + ' vàng + 2 gỗ', () =>
          buy(S.house * 90, () => S.house++, { 12: 2 }),
        );
      ['Thảm dệt', 'Bàn trà', 'Cây cảnh'].forEach(
        (v, j) =>
          (h += S.inside.includes(j)
            ? lineP(v + ' • Đã đặt')
            : b(v + ' • 35 vàng', () => buy(35, () => S.inside.push(j)))),
      );
      h += go('Thú cưng và trang phục', 'wear');
      break;
    case 'wear':
      title = 'Tủ đồ';
      h = '<canvas id="preview" width="280" height="155"></canvas>';
      styles.forEach((arr, j) => {
        h += '<p>' + clothes[j] + '</p><div class="row">';
        arr.forEach((v, k) => {
          let id = j + '-' + k,
            free = !k || S.owned.includes(id);
          h += b(
            v + (free ? '' : '<br>25 vàng'),
            () =>
              free
                ? (S.wear[j] = k)
                : buy(25, () => {
                    S.owned.push(id);
                    S.wear[j] = k;
                  }),
            S.wear[j] == k,
          );
        });
        h += '</div>';
      });
      h += '<p>Thú cưng</p>';
      pets.forEach((v, j) => {
        let free = !j || S.pets.includes(j);
        h += b(
          v + (free ? '' : ' • 50 vàng'),
          () =>
            free
              ? (S.pet = j)
              : buy(50, () => {
                  S.pets.push(j);
                  S.pet = j;
                }),
          S.pet == j,
        );
      });
      break;
    case 'well':
      title = 'Giếng làng';
      h =
        b(
          'Múc đầy 16 nước • Miễn phí',
          () => {
            if (S.water == 16) return say('Đã đầy nước');
            if (!S.jobs.some((j) => j.a == 3)) S.jobs.push({ i: -1, a: 3 });
            closeP();
            focusAt(...places[8]);
          },
          true,
        ) + go('Nghỉ chân', 'rest');
      break;
    case 'rest':
      title = 'Năng lượng • ' + S.en + '/32';
      h =
        lineP('Tự hồi 1 sức sau mỗi 10 giây.') +
        b('Ăn cơm • 8 vàng, hồi đầy', () =>
          S.en < 32 ? buy(8, () => (S.en = 32)) : say('Đã đầy sức'),
        );
      break;
    case 'animal':
      title = labels[i + 9];
      let a = S.animals[i];
      h =
        a == 0
          ? b('Xây chuồng • 60 vàng', () => buy(60, () => (S.animals[i] = -1)))
          : a < 0
            ? b('Cho ăn • 4 vàng, chờ 30 giây', () => buy(4, () => (S.animals[i] = S.clock + 30)))
            : sec(a)
              ? lineP('Chờ ' + timer(a))
              : b(
                  'Thu ' + names[i + 7],
                  () => {
                    S.animals[i] = -1;
                    add(i + 7);
                    S.xp += 4;
                  },
                  true,
                );
      break;
    case 'food':
      title = 'Quán nhỏ';
      if (n < 9) {
        h = go('Bán gói chè đầu tiên để mở quán', 'quests');
        break;
      }
      foods.forEach(
        (v, j) =>
          (h += b(v + ' • 1 gói chè + 1 ' + names[8 - j], () => {
            if (pay(0, { 6: 1, [8 - j]: 1 })) {
              add(10 + j);
              say('Đã làm ' + v);
            }
          })),
      );
      h += link(9) + link(10) + link(7);
      break;
    case 'staff':
      title = 'Nhân công';
      h = crewPanel();
      break;
    case 'clear':
      title = ['Gốc cây', 'Đá tảng', 'Bụi rậm'][i % 3];
      h = b('Dọn • 2 sức, nhận 2 ' + names[12 + +(i % 3 == 1)], () => {
        if (!S.cleared.includes(i) && pay(0, {}, 2)) {
          add(12 + +(i % 3 == 1), 2);
          S.cleared.push(i);
          closeP();
          say('Đã thu vật liệu');
        }
      });
      break;
    case 'gift':
      title = 'Quà mỗi ngày';
      h =
        lineP('Đã ghé làng ' + S.days + ' ngày • ' + date()) +
        (S.gift == date()
          ? lineP('Đã nhận quà hôm nay')
          : b(
              'Nhận 40 vàng và 1 gỗ',
              () => {
                S.gift = date();
                S.days++;
                add(12);
                gain(40);
              },
              true,
            )) +
        '<canvas id="preview" width="280" height="185"></canvas>' +
        (S.spin == date()
          ? lineP('Lượt hôm nay • ' + S.prize + ' vàng')
          : b('Quay may mắn miễn phí', () => {
              S.spin = date();
              spinning = floor(Math.random() * 6);
              spinEnd = t + 3;
              S.prize = prizes[spinning];
              S.gold += S.prize;
              log('Vòng quay +' + S.prize + ' vàng');
            }));
      let gift = month() < 3 ? 11 : month() < 6 ? 0 : 6,
        count = gift == 11 ? 1 : 2,
        reward = gift == 11 ? 175 : gift == 0 ? 85 : 180;
      h +=
        lineP(
          season() + ' • Tặng ' + amount(gift, count) + ' ' + names[gift] + ' cho làng mỗi ngày',
        ) +
        (S.event == date()
          ? 'Đã tham gia'
          : b('Đổi quà lấy ' + reward + ' vàng', () => {
              if (pay(0, { [gift]: count })) {
                S.event = date();
                gain(reward);
              }
            }));
      break;
    case 'ach':
      title = 'Thành tựu';
      [
        ['Hái 5 lượt', S.harvest, 5],
        ['Bán 3 món', S.sales, 3],
        ['Giao 2 đơn', S.sent, 2],
        ['Sưu tập 12 món', S.seen.length, 12],
        ['Trang trí 5 món', beauty(), 5],
      ].forEach(
        ([v, x, y], j) =>
          (h +=
            lineP(v + ' • ' + x + '/' + y) +
            (S.done.includes(j)
              ? 'Đã nhận'
              : x >= y
                ? b('Nhận 60 vàng', () => {
                    S.done.push(j);
                    gain(60);
                  })
                : '')),
      );
      h +=
        '<p>Bộ sưu tập • ' +
        S.seen.length +
        '/15</p>' +
        names.map((a, j) => (S.seen.includes(j) ? a : '?')).join(' · ');
      break;
    case 'news':
      title = 'Thông báo';
      h = S.log.map(lineP).join('') || 'Chưa có thông báo.';
      break;
    case 'biz':
      title = 'Doanh nghiệp';
      h =
        lineP(
          'Cấp ' +
            level() +
            ' • ' +
            S.xp +
            ' kinh nghiệm<br>Đã bán ' +
            S.sales +
            ' món • Giao ' +
            S.sent +
            ' đơn<br>Điểm đẹp ' +
            beauty() +
            ' • Giá bán +' +
            beauty() * 5 +
            '%',
        ) +
        go('Nhân công', 'staff') +
        go('Xưởng chè', 'factory') +
        link(14) +
        go('Sự kiện và quà', 'gift') +
        go('Câu cá ở suối', 'fish') +
        lineP(
          'Long Cốc • Tân Sơn, Phú Thọ<br>Tự lưu trên trình duyệt. Tính bù tối đa 4 giờ. ' +
            (failed ? 'Trình duyệt đang chặn lưu.' : ''),
        );
      break;
    case 'neighbor':
      title = 'Ghé làng bên';
      if (villageOnline) h += b('Ghé vườn người chơi', openGardens, true);
      h +=
        (villageOnline ? go('Góp sức cùng người chơi ở Hội làng', 'village') : '') +
        '<canvas id="preview" width="280" height="150"></canvas>' +
        lineP('Vườn của các nhân vật trong game');
      ['Lan', 'Nghĩa', 'Thảo'].forEach(
        (v, j) => (h += b('Vườn ' + v, () => (neighbor = j), neighbor == j)),
      );
      h += sec(S.help)
        ? lineP('Lượt giúp tiếp theo sau ' + timer(S.help))
        : b(
            'Tưới giúp • 2 nước, nhận 20 vàng',
            () => {
              if (S.water < 2) return say('Hãy múc thêm nước');
              S.water -= 2;
              S.help = S.clock + 90;
              gain(20, 'Cảm ơn bạn!');
            },
            true,
          );
      break;
    case 'fish':
      title = 'Câu cá suối làng';
      h =
        '<canvas id="preview" width="280" height="150"></canvas><p id="bite">Kéo trong vòng 2 giây khi phao chìm!</p>' +
        b(
          fish ? 'Kéo cần' : 'Thả cần • 1 sức',
          () => {
            if (!fish) {
              if (pay(0, {}, 1)) fish = now() + 2 + Math.random() * 4;
            } else {
              if (now() >= fish && now() <= fish + 2) {
                add(9);
                S.xp += 5;
                say('Câu được 1 cá suối');
              } else say('Cá tuột mất rồi');
              fish = 0;
            }
          },
          true,
        );
      break;
    case 'talk':
      title = ['Bà Mận', 'Chú Sơn', 'Chị Mai'][i];
      h =
        lineP(
          [
            '“Chỉ hái búp non và hai lá kề dưới nhé!”',
            '“Chè vừa hái nhớ rải mỏng, đừng để nóng trong giỏ.”',
            '“Chợ có ba ô hàng. Bày cả bánh trà cho khách nhé!”',
          ][i],
        ) +
        go('Nhiệm vụ', 'quests') +
        link([8, 0, 7][i]);
      break;
  }
  $('title').textContent = title;
  $('body').innerHTML = h;
  $('panel').dataset.mode = mode;
  paintIcons($('body'));
  preview();
}
