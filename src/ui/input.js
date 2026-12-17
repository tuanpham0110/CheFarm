let pts = new Map(),
  drag = false,
  sweep = false,
  pinch = 0,
  lastCell = -1;
function point(x, y) {
  return [cam.x + (x - W / 2) / cam.z, cam.y + (y - center) / cam.z];
}
function scan(x, y) {
  let [a, b] = point(x, y);
  for (let i = 0; i < S.land * 6; i++) {
    let [u, v] = plot(i);
    if (abs(u - a) < 50 && abs(v - b) < 34) {
      if (i != lastCell) startAt(i, tool, lastCell >= 0);
      lastCell = i;
      return true;
    }
  }
  return false;
}
function distance() {
  let [a, b] = [...pts.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}
cv.onpointerdown = (e) => {
  e.preventDefault();
  if (!S.started) return;
  if (draft) return editStart(e);
  cv.setPointerCapture(e.pointerId);
  viewPlan = null;
  pan = null;
  closeMenu();
  let x = e.clientX,
    y = e.clientY;
  pts.set(e.pointerId, { x, y, a: x, b: y });
  $('ring').innerHTML = '';
  if (pts.size == 1) {
    drag = false;
    lastCell = -1;
    sweep = tool >= 0 && scan(x, y);
  } else {
    drag = true;
    sweep = false;
    pinch = distance();
  }
};
cv.onpointermove = (e) => {
  if (draft) return editMove(e);
  let p = pts.get(e.pointerId);
  if (!p) return;
  let x = e.clientX,
    y = e.clientY,
    dx = x - p.x,
    dy = y - p.y;
  p.x = x;
  p.y = y;
  if (pts.size > 1) {
    let d = distance();
    zoom(d / (pinch || 1));
    pinch = d;
    return;
  }
  if (Math.hypot(x - p.a, y - p.b) > 5) drag = true;
  if (sweep) {
    let n = Math.ceil(Math.hypot(dx, dy) / 20);
    for (let i = 1; i <= n; i++) scan(x - dx * (1 - i / n), y - dy * (1 - i / n));
  } else if (drag) {
    cam.x -= dx / cam.z;
    cam.y -= dy / cam.z;
    limit();
  }
};
cv.onpointerup = (e) => {
  if (draft) return editEnd(e);
  stamp = performance.now();
  pts.delete(e.pointerId);
  if (sweep) {
    save();
    sweep = false;
    return;
  }
  if (!drag && !pts.size) {
    if (visiting()) return walkInGarden(...point(e.clientX, e.clientY));
    let [x, y] = point(e.clientX, e.clientY),
      a = spots.find((v) => abs(v.x - x) < v.w && abs(v.y - y) < v.h);
    if (a) a.fn();
    else if (fishingSpot(x, y)) openP('fish');
    else if (y > 0 && y < MH) move(x, y);
  }
};
cv.onpointercancel = () => {
  pts.clear();
  sweep = false;
  drag = true;
  held = null;
};
cv.onwheel = (e) => {
  e.preventDefault();
  if (draft) return;
  zoom(Math.exp(-e.deltaY * 0.001), e.clientX, e.clientY);
};
$('veil').onpointerdown = (e) => {
  if (e.target == $('veil')) closeP();
};
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !S.started || stale) return;
  if ($('gardens').open) return;
  if (!$('chatDock').hidden) return hideChat();
  if (visiting()) return returnHome();
  if (mode) closeP();
  else if (draft) finishLayout(false);
  else if (menuOpen || tool >= 0) setTool(-1);
  else homeCam();
});
