const MW = ground.width,
  MH = ground.height;
let center = 0,
  fit = 1,
  tall = true,
  focusTime = 0;
function sx(x) {
  return W / 2 + (x - cam.x) * cam.z;
}
function sy(y) {
  return center + (y - cam.y) * cam.z;
}
function limit() {
  const w = W / (2 * cam.z);
  cam.x = w >= MW / 2 ? MW / 2 : clamp(cam.x, w, MW - w);
  const half = min(MH / 2, (H * 0.31) / cam.z);
  cam.y = clamp(cam.y, half - 150, MH - half + 80);
}
function zoom(a, x = W / 2, y = center) {
  viewPlan = null;
  pan = null;
  let old = cam.z;
  cam.z = clamp(old * a, fit, max(2.1, fit * 2));
  cam.x += (x - W / 2) * (1 / old - 1 / cam.z);
  cam.y += (y - center) * (1 / old - 1 / cam.z);
  limit();
  closeMenu();
}
function homeCam() {
  viewPlan = null;
  pan = null;
  guide = null;
  cam = { x: MW / 2, y: MH / 2, z: fit };
  setTool(-1);
}
function farmView() {
  homeCam();
  const target = tall ? min(W / 455, H / 1040) : max(min(W / MW, H / 970), H / 1080);
  cam = { x: 764, y: 418, z: clamp(target, fit, max(1.35, fit)) };
  limit();
}
function toggleOverview() {
  if (cam.z === fit && cam.x === MW / 2 && cam.y === MH / 2) farmView();
  else homeCam();
}
function focusAt(x, y, field = false) {
  viewPlan = null;
  guide = { x, y, field };
  pan = { ...cam, start: t };
  focusTime = t;
  move(x + 50, y + 68);
}
function plot(i, layout = S.layout) {
  const hill = floor(i / 6),
    col = (i % 3) - 1,
    row = floor((i % 6) / 3);
  return [
    780 + col * 108 + (row - 0.5) * (layout === 1 ? 40 : 0),
    [449, 49, 979][hill] + row * 73 + abs(col) * (layout === 2 ? -18 : 8),
  ];
}
function resize() {
  W = innerWidth;
  H = innerHeight;
  D = min(devicePixelRatio, 2);
  tall = W / H < 1.2;
  cv.width = W * D;
  cv.height = H * D;
  c.setTransform(D, 0, 0, D, 0, 0);
  center = H * 0.46;
  fit = min(
    W / MW,
    (center - (H <= 510 ? 47 : 69)) / (MH / 2),
    (H - center - (H <= 510 ? 58 : 92)) / (MH / 2),
  );
  fit = max(0.08, fit);
  held = null;
  applyLayout();
  if (draft || visiting()) homeCam();
  else farmView();
}
