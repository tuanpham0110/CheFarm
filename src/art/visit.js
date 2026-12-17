// Read-only view. The visitor's simulation keeps running in its own state.
const neighborMotion = new Map();
function drawVisit() {
  spots = [];
  beginLandscape();
  const farm = social.data?.owner.scene;
  if (farm) {
    for (let k = 0; k < farm.land * 6; k++) {
      const [x, y] = plot(k, farm.layout),
        code = farm.plots[k],
        wet = code > 25,
        growth = (code - 1) % 25;
      box(x - 51, y - 29, 102, 65, '#965222', 22);
      box(x - 51, y - 33, 102, 62, wet ? '#9b5831' : '#d38a42', 22);
      for (let r = -1; r <= 1; r++) line('#a95e2c', 4, x - 34, y + r * 13, x + 34, y + r * 13);
      if (code) {
        for (const offset of [-25, 0, 25]) {
          const d = 36 + growth * 1.4;
          if (growth < 8) sprout(x + offset, y + 4, 0.5);
          else c.drawImage(bush, x + offset - d / 2, y - d * 0.58, d, d * 0.76);
        }
        if (growth === 24) icon(20, x, y - 27, 42);
        else if (!wet) icon(1, x, y - 22, 34);
        else box(x - 31, y + 17, (62 * growth) / 24, 6, '#b7f649', 3);
      }
    }
    for (const i of locationIds()) {
      const [x, y] = lotsMap[farm.positions[i]];
      if (sites.includes(i) && farm.sites[i] < 2) {
        box(x - 75, y - 94, 150, 102, '#65883644', 28);
        icon(farm.sites[i] ? 11 : 19, x, y - 48, 44);
      } else structure(i, x, y, farm);
    }
    farm.decor.forEach((present, j) => {
      if (present)
        decor(
          ...(tall
            ? [
                [565, 183],
                [271, 1150],
                [582, 1068],
                [264, 1270],
              ]
            : [
                [319, 151],
                [853, 748],
                [428, 775],
                [950, 679],
              ])[j],
          j,
        );
    });
  }
  c.restore();
  if (farm?.weather === 1)
    for (let i = 0; i < 70; i++) {
      const x = (i * 137 + t * 540) % W,
        y = (i * 59 + t * 540) % H;
      line('#edffff9c', 1, x, y, x - 4, y + 12);
    }
}
function playerLabel(name, id, x, y) {
  if (x < 0 || x > W || y < 0 || y > H) return;
  c.font = '13px N';
  const w = c.measureText(name).width + 18;
  const left = clamp(x, w / 2 + 3, W - w / 2 - 3);
  box(left - w / 2, y - 11, w, 21, '#194738eb', 10);
  txt(name, left, y, 13, '#fffada');
  const data = social.data;
  if (!data || social.muted.has(id)) return;
  const message = data.messages.findLast((m) => m.sender === id);
  if (!message || data.now - message.sent + Date.now() - social.received > 8500) return;
  let text = message.body;
  c.font = '15px N';
  while (text && c.measureText(text).width > min(230, W - 46)) text = text.slice(0, -1);
  if (text !== message.body) text += '…';
  const width = c.measureText(text).width + 22,
    centerX = clamp(x, width / 2 + 3, W - width / 2 - 3);
  box(centerX - width / 2, y - 48, width, 30, '#fff9df', 14);
  poly('#fff9df', left - 5, y - 19, left + 5, y - 19, left, y - 13);
  txt(text, centerX, y - 33, 15, '#3b301c');
}
function drawNeighbors() {
  const data = social.data,
    scale = clamp(0.41 / cam.z, 0.64, 0.86);
  if (!visiting() && !menuOpen && !doing)
    playerLabel(S.name, data?.id, sx(hero.x), sy(hero.y) - scale * cam.z * 165 - 13);
  if (!data || !connected()) return;
  const people = data.guests.filter((p) => p.id !== data.id);
  if (visiting())
    people.push(data.owner, {
      id: data.id,
      name: S.name,
      scene: { ...social.walk, looks: S.looks, wear: S.wear },
    });
  for (const id of neighborMotion.keys())
    if (!people.some((p) => p.id === id)) neighborMotion.delete(id);
  for (const p of people) {
    const s = p.scene;
    let x = (s.x * MW) / 1000,
      y = (s.y * MH) / 1000;
    if (s.target) {
      const [px, py] = plot(s.target - 1, s.layout);
      x = px + (s.target % 3 === 0 ? 64 : -64);
      y = py + 23;
    }
    const pos = neighborMotion.get(p.id) || { x, y };
    const dx = x - pos.x,
      dy = y - pos.y,
      d = Math.hypot(dx, dy),
      step = min(1, (dt * 430) / (d || 1));
    pos.x += dx * step;
    pos.y += dy * step;
    neighborMotion.set(p.id, pos);
    const a = s.activity - 1,
      job = a >= 0 && a < 4 ? { a } : null;
    const px = sx(pos.x),
      py = sy(pos.y),
      zoom = cam.z * scale;
    if (s.pet) pet(px - 35, py, s.pet, cam.z);
    person(
      px,
      py,
      zoom,
      s.looks,
      s.wear,
      d > 3,
      dx < -2 || (s.target && s.target % 3 === 0) ? -1 : 1,
      job,
      t % 1,
    );
    playerLabel(p.name, p.id, px, py - zoom * 165 - 12);
  }
}
