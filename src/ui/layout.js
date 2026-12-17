// Each site owns a slot ID. Portrait and landscape share the same permutation.
const lotsMap = [...places, [1380, 497], [1235, 990]];
let draft = null,
  chosen = -1,
  held = null,
  historySlots = [];
const allLots = () => Array.from({ length: 17 }, (_, j) => j).filter((j) => j !== 4);
const locationIds = () => allLots().filter((j) => j < 15);
function applyLayout() {
  const arrangement = draft || S.positions;
  for (let i of locationIds()) places[i] = [...lotsMap[arrangement[i]]];
}
function arrangeMode() {
  closeP();
  homeCam();
  pts.clear();
  draft = [...S.positions];
  chosen = -1;
  held = null;
  historySlots = [];
  document.body.classList.add('editing');
  renderControls();
}
function finishLayout(commit) {
  if (commit) {
    S.positions = [...draft];
    save();
  }
  draft = null;
  chosen = -1;
  held = null;
  applyLayout();
  document.body.classList.remove('editing');
  $('editControls').innerHTML = '';
  say(commit ? 'Đã lưu vị trí công trình' : 'Đã giữ bố cục cũ');
}
function renderControls() {
  $('editControls').innerHTML =
    '<div id="editHint">' +
    (chosen < 0 ? 'Kéo nhà hoặc chạm để chọn' : labels[chosen] + ' · Chọn ô trống hoặc đổi chỗ') +
    '</div><div class="editBar"><button onclick="finishLayout(false)">Hủy</button><button onclick="resetLayout()">Mặc định</button><button onclick="undoLayout()" ' +
    (!historySlots.length ? 'disabled' : '') +
    '>Hoàn tác</button><button class="green" onclick="finishLayout(true)">Lưu</button></div>';
}
function resetLayout() {
  historySlots.push([...draft]);
  draft = Array.from({ length: 15 }, (_, i) => i);
  chosen = -1;
  applyLayout();
  renderControls();
}
function undoLayout() {
  if (historySlots.length) draft = historySlots.pop();
  chosen = -1;
  applyLayout();
  renderControls();
}
function lotAt(x, y) {
  const [a, b] = point(x, y);
  let best = -1,
    d = Infinity;
  for (let slot of allLots()) {
    let [u, v] = lotsMap[slot],
      dx = abs(a - u),
      dy = abs(b - v + 37);
    if (dx < 90 && dy < 82 && dx * dx + dy * dy < d) {
      best = slot;
      d = dx * dx + dy * dy;
    }
  }
  return best;
}
function dropAt(slot) {
  if (chosen < 0 || slot < 0) return;
  let other = draft.indexOf(slot),
    start = draft[chosen];
  if (start !== slot) {
    historySlots.push([...draft]);
    draft[chosen] = slot;
    if (other >= 0) draft[other] = start;
    applyLayout();
  }
  chosen = -1;
}
function editStart(e) {
  if (held) return;
  cv.setPointerCapture(e.pointerId);
  let slot = lotAt(e.clientX, e.clientY);
  held = {
    pointer: e.pointerId,
    slot,
    id: draft.indexOf(slot),
    x: e.clientX,
    y: e.clientY,
    hover: slot,
    dragged: false,
  };
}
function editMove(e) {
  if (!held || held.pointer !== e.pointerId) return;
  if (held.id >= 0 && Math.hypot(held.x - e.clientX, held.y - e.clientY) > 5) {
    chosen = held.id;
    held.dragged = true;
    held.hover = lotAt(e.clientX, e.clientY);
    held.cursor = point(e.clientX, e.clientY);
  }
}
function editEnd(e) {
  if (!held || held.pointer !== e.pointerId) return;
  let slot = lotAt(e.clientX, e.clientY);
  if (held.dragged) {
    if (slot >= 0) dropAt(slot);
    else say('Thả vào ô có viền sáng');
  } else if (slot < 0) chosen = -1;
  else if (chosen >= 0) dropAt(slot);
  else chosen = held.id;
  held = null;
  renderControls();
}
function drawLayout() {
  c.save();
  c.translate(sx(0), sy(0));
  c.scale(cam.z, cam.z);
  for (let slot of allLots()) {
    let [x, y] = lotsMap[slot],
      i = draft.indexOf(slot),
      active = i === chosen && chosen >= 0,
      hover = held?.dragged && held.hover === slot;
    c.lineWidth = hover || active ? 7 : 4;
    c.strokeStyle = hover ? '#fff798' : active ? '#ffc735' : '#fffbe2';
    if (i < 0) c.setLineDash([12, 7]);
    box(
      x - 83,
      y - 115,
      166,
      146,
      hover ? '#ffe97399' : active ? '#ffd44e66' : i < 0 ? '#366643aa' : '#ffe9a611',
      22,
    );
    c.stroke();
    c.setLineDash([]);
    if (i < 0) txt('+', x, y - 43, 57, '#fffedc');
  }
  if (held?.dragged) {
    let [x, y] = held.cursor;
    c.globalAlpha = 0.88;
    structure(held.id, x, y + 14);
    tag(labels[held.id], x, y - 118);
  }
  c.restore();
}
