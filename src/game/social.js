const activityNames = [
  'Đang ở vườn',
  'Đang gieo hạt',
  'Đang tưới nước',
  'Đang hái chè',
  'Đang múc nước',
  'Đang đi dạo',
  'Đang chế biến chè',
  'Đang ở chợ',
  'Đang câu cá',
  'Đang xây dựng',
  'Đang thay đồ',
  'Đang trò chuyện',
];
const social = {
  room: '',
  data: null,
  busy: false,
  again: false,
  next: 0,
  received: 0,
  error: '',
  unread: false,
  seen: 0,
  epoch: 0,
  muted: new Set(),
  walk: { x: 580, y: 480 },
};
const visiting = () => !!social.room;
const connected = () => villageOnline && S.sharing && !stale;
const activity = () =>
  !$('chatDock').hidden
    ? 11
    : S.jobs.length
      ? S.jobs[0].a + 1
      : draft
        ? 9
        : { machine: 6, factory: 6, market: 7, display: 7, fish: 8, build: 9, site: 9, wear: 10 }[
            mode
          ] || (Math.hypot(hero.x - hero.tx, hero.y - hero.ty) > 4 ? 5 : 0);

function localScene() {
  const target = S.jobs[0]?.i;
  return {
    looks: S.looks,
    wear: S.wear,
    land: S.land,
    layout: S.layout,
    house: S.house,
    positions: S.positions,
    animals: S.animals.map((a) => +!!a),
    pet: S.pet,
    weather: S.weather,
    level: level(),
    decor: decos.map((_, i) => +S.decor.includes(i)),
    sites: S.sites.map((v, i) =>
      v === -1 ? (S.q[i]?.some((o) => o.left > 0) ? 3 : 2) : v > 0 ? 1 : 0,
    ),
    plots: S.plots.map((p) => (p ? 1 + floor(p.g) + (p.wet ? 25 : 0) : 0)),
    activity: visiting() ? 5 : activity(),
    target: !visiting() && target >= 0 ? target + 1 : 0,
    x: visiting() ? social.walk.x : round(clamp(hero.x / MW, 0, 1) * 1000),
    y: visiting() ? social.walk.y : round(clamp(hero.y / MH, 0, 1) * 1000),
  };
}
function setupSocial() {
  $('friends').hidden = !villageOnline;
  $('onlineOptions').hidden = !villageOnline;
  if (!villageOnline) return;
  if (!/^[a-f0-9]{32}$/.test(S.gardenKey)) S.gardenKey = crypto.randomUUID().replaceAll('-', '');
  if (connected()) requestUpdate();
}
function requestUpdate() {
  social.next = 0;
  if (!social.busy && connected()) void syncGarden();
  else social.again = true;
}
function openGardens() {
  closeP();
  closeMenu();
  hideChat();
  $('rename').value = S.name;
  $('rename').setCustomValidity('');
  $('gardens').showModal();
  displayGardens();
  requestUpdate();
}
for (const id of ['nickname', 'rename'])
  $(id).oninput = function () {
    this.setCustomValidity('');
  };
$('profile').onsubmit = (event) => {
  event.preventDefault();
  const name = validNameInput($('rename'));
  if (!name) return;
  S.name = name;
  save();
  requestUpdate();
  $('gardens').close();
  say('Đã đổi tên thành ' + name);
};
function resetRoom() {
  social.epoch++;
  social.data = null;
  social.received = 0;
  social.error = '';
  social.seen = 0;
  social.unread = false;
  $('chatToggle').textContent = 'Trò chuyện';
  $('chatTitle').textContent = 'Trò chuyện';
  social.walk = { x: 600, y: 475 };
  neighborMotion.clear();
  $('chatLog').replaceChildren();
  $('chatText').value = '';
  hideChat();
}
function returnHome() {
  social.room = '';
  resetRoom();
  $('visitBar').hidden = true;
  $('ui').hidden = false;
  homeCam();
  displayGardens();
  requestUpdate();
}
function changeSharing() {
  S.sharing = !S.sharing;
  save();
  returnHome();
  if (!S.sharing) {
    // Let the last in-flight update finish before removing the listing.
    social.leave = true;
    void syncGarden();
  } else social.leave = false;
  displayGardens();
}
function enterGarden(id) {
  if (!connected()) return;
  resetRoom();
  social.room = id;
  $('gardens').close();
  $('visitBar').hidden = false;
  $('visitingName').textContent = 'Đang đến vườn…';
  $('visitingAction').textContent = 'Chạm đất để di chuyển';
  $('ui').hidden = true;
  pts.clear();
  homeCam();
  requestUpdate();
}
function walkInGarden(x, y) {
  social.walk = {
    x: round(clamp(x / MW, 0.1, 0.95) * 1000),
    y: round(clamp(y / MH, 0.15, 0.95) * 1000),
  };
  social.next = 0;
}
function displayGardens() {
  const on = connected();
  $('sharing').textContent = on ? 'Đóng vườn và tắt chat' : 'Mở vườn và bật chat';
  $('sharing').classList.toggle('green', !on);
  $('chatToggle').hidden = !on || !$('chatDock').hidden;
  const farms = social.data?.farms;
  $('gardenStatus').textContent = !on
    ? 'Vườn đang riêng tư.'
    : social.error ||
      (!farms
        ? 'Đang tìm hàng xóm…'
        : farms.length
          ? 'Vườn đang mở · ' + farms.length
          : 'Chưa có nhà nào khác mở vườn.');
  const list = $('farmList');
  list.replaceChildren();
  if (!on || !farms || !$('gardens').open) return;
  for (const farm of farms) {
    const button = document.createElement('button'),
      face = can(100, 100),
      label = document.createElement('span');
    ctx(face, () => person(50, 143, 0.83, farm.looks, farm.wear));
    label.textContent = farm.name;
    const note = document.createElement('small');
    note.textContent = 'Cấp ' + farm.level + ' · ' + activityNames[farm.activity];
    label.append(note);
    button.append(face, label, farm.id === social.room ? 'Đang ghé' : 'Ghé thăm');
    button.onclick = () => enterGarden(farm.id);
    list.append(button);
  }
}
async function syncGarden(message) {
  if (social.busy || stale || (!connected() && !social.leave)) return false;
  const epoch = social.epoch,
    leaving = !connected();
  const payload = leaving
    ? { key: S.gardenKey, leave: true }
    : {
        key: S.gardenKey,
        name: S.name,
        scene: localScene(),
        room: social.room,
        browse: $('gardens').open,
        message,
      };
  social.busy = true;
  social.again = false;
  try {
    const response = await fetch('/api/garden', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(9000),
      cache: 'no-store',
    });
    if (epoch !== social.epoch || stale) return false;
    if (response.status === 404 && visiting()) {
      returnHome();
      say('Chủ vườn đã rời đi. Bạn đã về nhà.');
      return false;
    }
    if (response.status === 429) {
      $('chatStatus').textContent = 'Bạn gửi hơi nhanh. Hãy thử lại sau 2 giây.';
      return false;
    }
    if (!response.ok) throw Error();
    const data = await response.json();
    if (epoch !== social.epoch || stale) return false;
    social.error = '';
    if (leaving) {
      social.leave = false;
      return true;
    }
    social.data = data;
    social.received = Date.now();
    if (visiting()) {
      $('visitingName').textContent = 'Vườn ' + data.owner.name;
      $('visitingAction').textContent = activityNames[data.owner.scene.activity] + ' · Chỉ xem';
    }
    displayChat();
    return true;
  } catch {
    if (epoch === social.epoch) {
      social.error = 'Đang kết nối lại…';
      if (social.received && Date.now() - social.received > 35000) {
        social.data = null;
        $('chatLog').replaceChildren();
      }
      $('chatStatus').textContent = social.error;
      if (visiting()) $('visitingAction').textContent = social.error;
      if (message) say('Chưa gửi được tin. Hãy thử lại.');
    }
    return false;
  } finally {
    social.busy = false;
    displayGardens();
    social.next = social.again
      ? 0
      : Date.now() +
        (social.error
          ? 6000
          : visiting() || !$('chatDock').hidden || $('gardens').open || social.data?.guests.length
            ? 2200
            : 5000);
  }
}
let lastActivity = '';
setInterval(() => {
  if (!S.started || document.hidden || stale || social.busy || (!connected() && !social.leave))
    return;
  const current = activity() + ':' + S.jobs[0]?.i;
  if (Date.now() >= social.next || (current !== lastActivity && !social.error)) {
    lastActivity = current;
    void syncGarden();
  }
}, 400);
function hideChat() {
  $('chatDock').hidden = true;
  $('chatToggle').hidden = !connected();
}
function toggleChat() {
  if (!connected()) return;
  if (!$('chatDock').hidden) return hideChat();
  closeMenu();
  $('chatToggle').hidden = true;
  $('chatDock').hidden = false;
  $('chatStatus').textContent = 'Đang kết nối…';
  displayChat();
  requestUpdate();
  $('chatText').focus();
}
function displayChat() {
  const data = social.data;
  if (!data) return;
  const messages = data.messages.filter((m) => !social.muted.has(m.sender));
  const latest = messages.at(-1);
  if ($('chatDock').hidden && latest && latest.seq > social.seen && latest.sender !== data.id)
    social.unread = true;
  if (!$('chatDock').hidden) social.unread = false;
  social.seen = latest?.seq || 0;
  $('chatToggle').textContent = (social.unread ? '● ' : '') + 'Chat · ' + (data.guests.length + 1);
  $('chatTitle').textContent = 'Vườn ' + data.owner.name;
  $('chatStatus').textContent = 'Chat chung · 10 phút gần nhất';
  const log = $('chatLog');
  const follow = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
  const scroll = log.scrollTop;
  log.replaceChildren();
  if (!messages.length) log.textContent = 'Chào mọi người bằng một tin nhắn nhé!';
  for (const m of messages) {
    const line = document.createElement('div'),
      who = document.createElement('b');
    who.textContent = m.name + ' ';
    line.append(who, m.body);
    if (m.sender === data.id) line.className = 'mine';
    else {
      const mute = document.createElement('button');
      mute.textContent = 'Ẩn';
      mute.setAttribute('aria-label', 'Ẩn tin của ' + m.name);
      mute.onclick = () => {
        social.muted.add(m.sender);
        displayChat();
      };
      line.append(mute);
    }
    log.append(line);
  }
  log.scrollTop = follow ? log.scrollHeight : scroll;
}
$('sendChat').onsubmit = async (event) => {
  event.preventDefault();
  const field = $('chatText'),
    message = field.value.trim();
  if (!message || !connected() || field.readOnly) return;
  field.readOnly = true;
  const epoch = social.epoch;
  try {
    while (social.busy) await new Promise((resolve) => setTimeout(resolve, 80));
    if (epoch === social.epoch && (await syncGarden(message))) field.value = '';
  } finally {
    field.readOnly = false;
  }
};
