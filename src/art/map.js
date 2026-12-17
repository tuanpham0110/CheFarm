function move(x, y) {
  if (S.jobs.length) return;
  hero.tx = x;
  hero.ty = y;
}
function circle(x, y, r, f) {
  e(x, y, r, r, '#664526');
  e(x, y, r - 5, r - 5, '#fff6d1');
  c.beginPath();
  c.arc(x, y, r - 3, -PI / 2, PI * 2 * f - PI / 2);
  c.strokeStyle = '#7fce36';
  c.lineWidth = 7;
  c.stroke();
}
function world() {
  animateView();
  if (pan && guide) {
    let f = min(1, (t - pan.start) / 0.42);
    f = f * f * (3 - 2 * f);
    cam.x = pan.x + (guide.x - pan.x) * f;
    cam.y = pan.y + (guide.y - pan.y) * f;
    cam.z = pan.z + (max(fit * 1.42, 0.86) - pan.z) * f;
    limit();
    if (f >= 1) pan = null;
  }
  spots = [];
  const z = cam.z;
  beginLandscape();
  drawHomeFarm(z);
}
// Leaves the context in world coordinates for either farm renderer.
function beginLandscape() {
  const z = cam.z,
    edge = (visiting() ? social.data?.owner.scene.land : S.land) === 1 && z > fit + 0.01 ? 145 : 0;
  const top = sy(edge);
  box(0, 0, W, H, '#9ac655');
  back(max(1, top + 18 * z));
  c.save();
  c.translate(sx(0), sy(0));
  c.scale(z, z);
  const ext = max(0, sx(0) / z);
  if (ext > 0 || sy(MH) < H) {
    const height = (H - top) / z;
    box(-ext, edge, MW + ext * 2, height, grad(0, MH, '#94c74b', '#b7da57', '#9ece49', '#85bb42'));
    box(-ext, edge, MW + ext * 2, height, c.createPattern(meadow, 'repeat'));
    // Carry the roads and water past the edges previously hidden by trees.
    for (const [k, w] of [
      ['#93b53e', 67],
      ['#dfa957', 58],
      ['#f6ce80', 52],
    ]) {
      if (ext > 0) {
        line(k, w, -ext, 644, 4, 644);
        line(k, w, MW - 4, 606, MW + ext, 606);
      }
      if (sy(MH) < H) line(k, w, 589, MH - 6, 570, MH + 160, 630, MH + 430, 590, MH + height);
    }
    if (sy(MH) < H) {
      c.save();
      c.beginPath();
      c.rect(-ext, MH - 1, MW + ext * 2, height);
      c.clip();
      paintWater();
      c.restore();
    }
  }
  c.drawImage(ground, 0, edge, MW, MH - edge, 0, edge, MW, MH - edge);
  drawRipples(edge);
  if (ext > 0 || sy(MH) < H) {
    for (const [x, y, size] of meadowTrees) {
      if (x + 75 < -ext || x - 75 > MW + ext || sy(y - 145) > H || sy(y) < 0) continue;
      tree(x, y, size);
    }
  }
  box(-ext, edge, MW + ext * 2, 48, grad(edge, edge + 48, '#94c74b', '#94c74b00'));
  if (edge) for (const x of [296, 564, 1030, 1492]) c.drawImage(bush, x - 47, edge - 29, 94, 56);
}
const meadowTrees = [
  [-242, 340, 0.88],
  [-162, 388, 0.6],
  [ground.width + 157, 488, 0.82],
  [ground.width + 265, 850, 0.64],
  [-174, 974, 0.88],
  [ground.width + 192, 1018, 0.98],
  [1214, ground.height + 163, 0.96],
  [1302, ground.height + 211, 0.63],
  [441, ground.height + 345, 0.83],
  [883, ground.height + 530, 1.03],
  [1541, ground.height + 651, 0.72],
  [223, ground.height + 825, 0.93],
  [307, ground.height + 861, 0.65],
  [1150, ground.height + 986, 0.88],
];
function drawSite(i, x, y, state, view = S) {
  structure(i, x, y, view);
  if (state === 1 && view === S) {
    circle(x, y - 43, 42, 1 - sec(S.sites[i]) / 5);
    at(x, y - 43, 1, () => icon(11, 0, 0, 54), sin(t * 10) * 0.45);
  } else if (state < 2) {
    const canBuild = view === S && S.chapter >= gates[i];
    e(x + 56, y - 80, 20, 19, canBuild ? '#e7fa95' : '#fff0bb');
    icon(state === 1 || canBuild ? 11 : 19, x + 56, y - 80, 30);
  }
}
function drawHomeFarm(z) {
  for (let j = 0; j < 3; j++) {
    let [x, y] = plot(6 * j + 1);
    if (j >= S.land) {
      if (j === 1 && !draft && cam.z > fit + 0.01) continue;
      c.save();
      c.setLineDash([14, 10]);
      c.lineWidth = 3;
      c.strokeStyle = '#738d4577';
      box(x - 169, y - 39, 338, 150, '#809e3933', 38);
      c.stroke();
      c.restore();
      icon(19, x, y + 16, 48);
      at(x, y + 63, clamp(0.73 / z, 1, 1.82), () =>
        tag('Đồi ' + (j + 1) + ' • Cấp ' + (j == 1 ? 3 : 6), 0, 0),
      );
      hit(x, y + 33, 165, 69, () => openP('land'));
      continue;
    }
    for (let k = 6 * j; k < 6 * j + 6; k++) {
      let [a, b] = plot(k),
        p = S.plots[k];
      at(a, b, 1, () => {
        box(-51, -29, 102, 65, '#965222', 22);
        box(-51, -33, 102, 62, grad(-32, 26, '#e7a555', '#bf692c'), 23);
        for (let r of [-1, 0, 1]) line('#a95e2c', 6, -34, r * 13, 34, r * 13);
        if (p?.wet && p.g < 24) box(-48, -30, 96, 57, '#6a301c59', 21);
        if (!p) {
          line('#ffe19a', 5, -10, 0, 10, 0);
          line('#ffe19a', 5, 0, -10, 0, 10);
        } else {
          if (p.g < 10) {
            for (let v of [-26, 0, 26])
              if (p.g < 4) e(v, 0, 6, 4, '#ffdf80');
              else sprout(v, 6, 0.57);
          } else
            for (let v of [-25, 0, 25]) {
              let d = p.g < 16 ? 50 : 70;
              c.drawImage(bush, v - d / 2, -d * 0.58, d, d * 0.76);
              if (p.g >= 24) sprout(v, -12, 0.71);
            }
          if (p.g >= 24) {
            let w = -36 + sin(t * 4 + k) * 5;
            circle(0, w, 23, oldLeaf(p) ? 0 : 1 - (S.clock - p.ripe) / 45);
            icon(oldLeaf(p) ? 21 : 20, 0, w, 32);
          } else if (!p.wet) icon(1, 0, -18, 39);
          else {
            box(-31, 17, 62, 7, '#67381b', 4);
            box(-31, 17, (62 * p.g) / 24, 7, '#b7f649', 4);
            if (z > 0.65) {
              box(-17, -36, 34, 19, '#53341ccc', 8);
              txt(secondsToBud(p) + 's', 0, -26, 14, '#fff8df');
            }
          }
        }
      });
      hit(a, b, 53, 36, () => {
        let actNow = nextAction(k);
        if (startAt(k, actNow)) lookAtPlot(k);
      });
    }
  }
  S.jobs.forEach((j, q) => {
    if (j.i >= 0) {
      let [x, y] = plot(j.i);
      e(x + 34, y + 14, 17, 17, '#724225');
      txt(q + 1, x + 34, y + 14, 21, '#fff6d4');
    }
  });
  places.forEach(([x, y], i) => {
    if (i == 4) return;
    const finished = !sites.includes(i) || built(i);
    drawSite(i, x, y, finished ? 2 : S.sites[i] > 0 ? 1 : 0);
    if (finished && i < 6) {
      let q = S.q[i],
        u = q.find((o) => o.left > 0),
        j = outputs[i],
        blocked = full(j) && q.length;
      if (u) {
        circle(x + 51, y - 88, 30, 1 - u.left / u.total);
        txt(Math.ceil(u.left), x + 51, y - 88, 22);
      }
      if (ready(i)) {
        let h = y - 126 + sin(t * 4) * 7;
        circle(x - 8, h, 33, 1);
        icon(20 + j, x - 8, h, 43);
        hit(x - 8, h, 42, 42, () => {
          collect(i);
          save();
          hud();
        });
      }
      if (blocked) icon(36, x - 47, y - 79, 62);
    }
    hit(x, y - 45, 79, 62, () => {
      move(x, y + 36);
      building(i);
    });
  });
  let scale = clamp(0.41 / z, 0.64, 0.86);
  if (!draft) {
    if (S.trucks.some(Boolean)) truck(places[12][0] + sin(t) * 80, places[12][1] + 30);
    S.decor.forEach((j) => decor(...decorSpots[j], j));
    obstacles.forEach(([x, y], i) => {
      if (S.cleared.includes(i)) return;
      if (i % 3 == 0) {
        box(x - 23, y - 31, 46, 32, '#794223', 7);
        e(x, y - 30, 24, 10, '#fcbd73');
        e(x, y - 30, 15, 6, '#bb743c');
      } else if (i % 3 == 1) {
        e(x, y - 10, 29, 19, '#747961');
        e(x - 5, y - 17, 22, 14, '#b5b69b');
      } else flower(x, y - 12, 13, '#f98c58');
      hit(x, y - 12, 31, 27, () => openP('clear', i));
    });
    tag('Câu cá', 390, 900);
    hit(390, 900, 43, 16, () => openP('fish'));
    for (let j = 0; j < 3; j++) {
      let [x, y] = [
        [519, 601],
        [987, 374],
        [973, 712],
      ][j];
      x += sin(t * 0.55 + j) * 48;
      person(x, y, 0.47, [j % 2, j, 0, 1], [j + 1, 0, 0, 1, 0], true);
      if (floor(t / 6) % 3 == j) {
        e(x + 39, y - 80, 27, 16, '#fff4cf');
        for (let q = -1; q <= 1; q++) e(x + 39 + q * 10, y - 80, 3, 3, '#864522');
      }
      hit(x, y - 41, 36, 55, () => openP('talk', j));
    }
    if (!draft) drawCrew();
    if (S.workers[1] > S.clock)
      person(
        places[1][0] + sin(t) * 80,
        places[1][1] + 54,
        0.45,
        [0, 1, 0, 1],
        [3, 1, 0, 0, 0],
        true,
      );
    if (S.stall.some(Boolean))
      person(places[7][0] + 55, places[7][1] + 36, 0.5, [1, 1, 0, 1], [2, 0, 1, 1, 0], true);
    let a = hero,
      dx = a.tx - a.x,
      dy = a.ty - a.y,
      d = Math.hypot(dx, dy),
      f = min(1, (dt * 330) / (d || 1));
    if (!S.jobs.length) {
      if (d > 2) facing = dx < 0 ? -1 : 1;
      else if (lastWorked >= 0) facing = plot(lastWorked)[0] > a.x ? 1 : -1;
      a.x += dx * f;
      a.y += dy * f;
    }
    if (S.pet) pet(a.x - 40, a.y + 6 + sin(t * 7) * 2, S.pet);
    person(
      a.x,
      a.y,
      scale,
      S.looks,
      S.wear,
      d > 2 && !doing,
      facing,
      doing ? S.jobs[0] : null,
      jobTime,
    );
    if (doing && S.jobs.length) actionFx(S.jobs[0]);
    if (!S.jobs.length && tool < 0) {
      let r = clamp(12 / z, 15, 27),
        xx = a.x + 44 * scale,
        yy = a.y - 47 * scale;
      e(xx, yy, r + 2, r + 2, '#704524');
      e(xx, yy, r, r, '#ffebae');
      icon(
        validJobs(2).length ? 42 : validJobs(1).length && S.chapter > 0 ? 41 : 40,
        xx,
        yy,
        r * 1.44,
      );
    }
    if (menuOpen) placeMenu();
    let area = {
      x: a.x + 6,
      y: a.y - 78 * scale,
      w: max(39 * scale, 17 / z),
      h: 70 * scale,
      fn: showHands,
    };
    if (tool < 0 && !S.jobs.length) {
      if (guide && guide.x != null && !guide.field) spots.push(area);
      else spots.unshift(area);
    }
    if (!S.jobs.length && tool < 0 && !(guide && guide.x != null && !guide.field))
      spots.unshift({
        x: a.x + 44 * scale,
        y: a.y - 47 * scale,
        w: 13 / z,
        h: 13 / z,
        fn: showHands,
      });
    if (guide && guide.x != null && t - focusTime > 12) guide = null;
    if (guide) {
      let [x, y] = guide.x == null ? plot(guide.field) : [guide.x, guide.y],
        f = guide.field,
        r = sin(t * 5),
        w = f ? 117 : 166,
        h = f ? 79 : 125;
      if (guide.x == null) {
        w = 117;
        h = 79;
      }
      c.save();
      c.lineWidth = 6;
      c.strokeStyle = '#fff391';
      c.globalAlpha = 0.8 + r * 0.2;
      box(x - w / 2, y - h / 2 - (h == 79 ? 0 : 42), w, h, '#fff99633', 24);
      c.stroke();
      c.restore();
      let a = y - (h == 79 ? 59 : 113) + r * 10;
      poly('#874421', x - 30, a - 26, x + 30, a - 26, x, a + 7);
      poly('#ffd040', x - 24, a - 24, x + 24, a - 24, x, a + 1);
    }
  }
  c.restore();

  let hr = new Date().getHours();
  if (hr < 6 || hr >= 18) {
    box(0, 0, W, H, '#34245336');
    for (let [x, y] of places) {
      let g = c.createRadialGradient(sx(x), sy(y), 1, sx(x), sy(y), 85 * z);
      g.addColorStop(0, '#ffc45055');
      g.addColorStop(1, '#ffba4200');
      box(sx(x) - 90 * z, sy(y) - 90 * z, 180 * z, 180 * z, g);
    }
  }
  if (S.weather == 2) box(0, 0, W, H, '#f3fff642');
  if (draft) drawLayout();
  for (let j = 0; j < places.length; j++) if (j != 4) farmSign(j);
  if (
    !draft &&
    S.jobs.length &&
    sx(hero.x) > 0 &&
    sx(hero.x) < W &&
    sy(hero.y) > 0 &&
    sy(hero.y) < H
  ) {
    let j = S.jobs[0],
      x = clamp(sx(hero.x), 51, W - 51),
      y = clamp(sy(hero.y) - scale * z * 165 - 15, 62, H - 86);
    box(x - 43, y - 11, 86, 22, '#603b23', 11);
    txt(jobNames[j.a] + (S.jobs.length > 1 ? ' ×' + S.jobs.length : ''), x, y, 12, '#fff7ce');
  }
  if (S.weather == 1)
    for (let i = 0; i < 100; i++) {
      let x = (i * 137) % W,
        y = (i * 59 + t * 540) % H;
      line('#edffff9c', 1, x, y, x - 4, y + 12);
    }
  puff = puff.filter((p) => t - p.b < 1.15);
  for (let p of puff) {
    let u = (t - p.b) / 1.15,
      x = sx(p.x),
      y = sy(p.y);
    txt(p.v, x, y - u * 70, 18, '#fff8a4', '#814223', 4);
    icon(p.i, x + (W / 2 - x) * u * u, y + (30 - y) * u * u, 24);
  }
}
