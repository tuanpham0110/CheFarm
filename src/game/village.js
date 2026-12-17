const villageOnline = document.documentElement.hasAttribute('data-village');
const villageDay = (ms = Date.now()) => new Date(ms + 7 * 3600000).toISOString().slice(0, 10);
const villageGoal = 20,
  villageLimit = 10;
let villageStats = null,
  villagePending = false,
  villageError = '',
  villageRefresh = 0;

function dailyFarm() {
  const day = villageDay();
  if (S.festival?.day !== day || !Number.isInteger(S.festival.picked) || !S.festival.id) {
    S.festival = { day, id: crypto.randomUUID(), picked: 0, sent: 0, claimed: false };
    villageStats = null;
    villageRefresh = 0;
  }
  return S.festival;
}
function recordHarvest() {
  // During catch-up only count harvests from the current day in Viet Nam.
  if (villageDay((S.last - catchUpLeft) * 1000) !== villageDay()) return;
  const farm = dailyFarm();
  farm.picked = min(villageLimit, farm.picked + 1);
  if (mode === 'village') dirty++;
}
function villageHud() {
  const farm = dailyFarm();
  const due = farm.picked - farm.sent;
  const reward = villageStats?.total >= villageGoal && farm.sent && !farm.claimed;
  const label = 'Hội làng' + (reward ? ' • Quà' : due > 0 ? ' +' + due : '');
  if ($('village').textContent !== label) $('village').textContent = label;
  if (mode === 'village' && Date.now() >= villageRefresh && !villagePending) syncVillage();
}

async function syncVillage(send = false) {
  if (stale || !villageOnline || villagePending) return;
  const farm = dailyFarm();
  if (send && farm.picked <= farm.sent) return;
  if (send && !save()) return say('Cần cho phép lưu trên trình duyệt để góp lượt.');
  villagePending = true;
  villageError = '';
  const abort = new AbortController();
  const timerId = setTimeout(() => abort.abort(), 8000);
  try {
    const headers = { 'X-Farm': farm.id };
    if (send) {
      headers['X-Day'] = farm.day;
      headers['X-Harvest'] = String(farm.picked);
    }
    const response = await fetch('/api/village', {
      method: send ? 'POST' : 'GET',
      headers,
      signal: abort.signal,
      cache: 'no-store',
    });
    if (stale || farm !== dailyFarm()) return;
    if (response.status === 409) throw Error('day');
    if (!response.ok) throw Error('network');
    const stats = await response.json();
    if (stats.day !== farm.day) throw Error('day');
    if (
      ![stats.mine, stats.farms, stats.total].every((n) => Number.isSafeInteger(n) && n >= 0) ||
      stats.mine > villageLimit ||
      stats.total < stats.mine
    )
      throw Error('invalid');
    villageStats = stats;
    farm.sent = stats.mine;
    villageHud();
    if (send) say('Cảm ơn bạn đã góp sức cho làng!');
    save();
  } catch (error) {
    villageError =
      error.message === 'day'
        ? 'Ngày trên máy chưa khớp với máy chủ. Hãy kiểm tra đồng hồ.'
        : 'Chưa kết nối được với làng. Lượt hái vẫn còn trên máy, bạn có thể thử lại trong ngày.';
  } finally {
    clearTimeout(timerId);
    villagePending = false;
    villageRefresh = Date.now() + 15000;
    if (!stale && mode === 'village') {
      const scroll = $('panel').scrollTop;
      drawP();
      $('panel').scrollTop = scroll;
    }
  }
}

function villagePanel() {
  const farm = dailyFarm(),
    stats = villageStats;
  const due = farm.picked - farm.sent;
  const done = stats?.total >= villageGoal;
  let html =
    '<div class="festival">' +
    ico(20, 38) +
    '<strong> Mùa hái chè</strong><p>' +
    (stats
      ? stats.total + ' / ' + villageGoal + ' lượt hái · ' + stats.farms + ' nông trại'
      : villageError
        ? 'Chưa có số liệu'
        : 'Đang kết nối với làng…') +
    '</p><div class="meter"><i style="width:' +
    min(100, ((stats?.total || 0) * 100) / villageGoal) +
    '%"></i></div>' +
    (done ? 'Cả làng đã đạt mục tiêu!' : 'Cùng đạt 20 lượt trước 0 giờ Việt Nam') +
    '</div><p>Bạn đã góp ' +
    farm.sent +
    ' / ' +
    villageLimit +
    ' lượt hôm nay. Chè vẫn ở trong kho.</p>';
  if (villageError) html += lineP(villageError);
  if (farm.claimed) html += lineP('Đã nhận 50 vàng hôm nay');
  else if (done && farm.sent) {
    html += btn(
      'Nhận 50 vàng',
      () => {
        if (farm !== dailyFarm() || farm.claimed || !save()) return;
        farm.claimed = true;
        gain(50, 'Hội làng');
      },
      true,
    );
  } else html += lineP('Mỗi nhà góp từ 1 lượt sẽ nhận 50 vàng khi làng đạt mục tiêu.');
  if (due > 0) {
    html += villagePending
      ? '<button disabled>Đang kết nối…</button>'
      : btn('Góp ' + due + ' lượt hái', () => syncVillage(true), true);
  } else if (farm.sent < villageLimit) {
    html += btn(
      'Ra đồi hái chè',
      () => {
        closeP();
        homeCam();
        const k = validJobs(2)[0] ?? validJobs(1)[0] ?? 0;
        focusAt(...plot(k), true);
      },
      true,
    );
  }
  if (villageError) html += btn('Thử lại', () => syncVillage());
  return (
    html +
    '<small>Làm mới sau mỗi 15 giây. Làng chỉ ghi mã ngẫu nhiên theo ngày và số lượt bạn góp.</small>'
  );
}
