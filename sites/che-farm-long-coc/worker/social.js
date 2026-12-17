// Only this projection of the farm may be sent to other browsers.
function publicScene(s) {
  const int = (x, max) => (Number.isInteger(x) && x >= 0 && x <= max ? x : 0);
  const list = (values, bounds) => bounds.map((n, i) => int(values?.[i], n));
  const positions = list(s.positions, Array(15).fill(16));
  const identity = Array.from({ length: 15 }, (_, i) => i);
  return {
    looks: list(s.looks, [1, 2, 2, 3]),
    wear: list(s.wear, [3, 2, 2, 2, 2]),
    land: int(s.land, 3) || 1,
    layout: int(s.layout, 2),
    house: int(s.house, 3) || 1,
    plots: list(s.plots, Array(18).fill(50)),
    sites: list(s.sites, Array(15).fill(3)),
    positions: new Set(positions).size === 15 && positions[4] === 4 ? positions : identity,
    animals: list(s.animals, [1, 1]),
    pet: int(s.pet, 3),
    decor: list(s.decor, [1, 1, 1, 1]),
    weather: int(s.weather, 5),
    activity: int(s.activity, 11),
    target: int(s.target, 18),
    x: int(s.x, 1000),
    y: int(s.y, 1000),
    level: int(s.level, 12) || 1,
  };
}

async function social(request, db) {
  if (request.method !== 'POST') return reply({ error: 'method' }, 405);
  if (request.headers.get('Origin') !== new URL(request.url).origin)
    return reply({ error: 'origin' }, 403);
  if (
    !request.headers.get('content-type')?.startsWith('application/json') ||
    Number(request.headers.get('content-length')) > 4096
  )
    return reply({ error: 'format' }, 400);
  const body = await request.text();
  if (body.length > 4096) return reply({ error: 'size' }, 413);
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return reply({ error: 'json' }, 400);
  }
  if (typeof data?.key !== 'string' || !/^[a-f0-9]{32}$/.test(data.key))
    return reply({ error: 'session' }, 400);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data.key));
  const id = Array.from(new Uint8Array(digest).slice(0, 12), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('');
  const sql = (query, ...args) => db.prepare(query).bind(...args);
  const now = Date.now(),
    active = now - 35000,
    recent = now - 600000;
  if (data.leave === true) {
    await db.batch([
      sql('DELETE FROM gardens WHERE id=?', id),
      sql('DELETE FROM garden_chat WHERE room=?', id),
    ]);
    return reply({ left: true });
  }
  const name = typeof data.name === 'string' ? data.name.normalize('NFC').trim() : '';
  if (!/^[\p{L}\p{N} _-]{1,16}$/u.test(name) || !/[\p{L}\p{N}]/u.test(name) || !data.scene)
    return reply({ error: 'profile' }, 400);
  const scene = JSON.stringify(publicScene(data.scene));
  const room = data.room || id;
  if (typeof room !== 'string' || !/^[0-9a-f]{24}$/.test(room))
    return reply({ error: 'room' }, 400);
  const msg = typeof data.message === 'string' ? data.message.normalize('NFC').trim() : '';
  if (
    data.message != null &&
    (!msg || msg.length > 160 || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(msg))
  )
    return reply({ error: 'text' }, 400);
  const queries = [
    sql(
      `INSERT INTO gardens(id,name,room,seen,scene)
        SELECT ?,?,?,?,? WHERE ?=? OR EXISTS
        (SELECT 1 FROM gardens WHERE id=? AND room=id AND seen>?)
        ON CONFLICT(id) DO UPDATE SET name=excluded.name,room=excluded.room,
        seen=excluded.seen,scene=excluded.scene`,
      id,
      name,
      room,
      now,
      scene,
      room,
      id,
      room,
      active,
    ),
    sql('SELECT id,name,scene FROM gardens WHERE id=? AND room=id AND seen>?', room, active),
    sql(
      'SELECT id,name,scene FROM gardens WHERE room=? AND id<>room AND seen>? ORDER BY seen DESC LIMIT 12',
      room,
      active,
    ),
  ];
  if (msg)
    queries.push(
      sql(
        `INSERT INTO garden_chat(room,sender,name,body,sent)
    SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM gardens WHERE id=? AND room=id AND seen>?)
    AND NOT EXISTS (SELECT 1 FROM garden_chat WHERE sender=? AND sent>?) RETURNING seq`,
        room,
        id,
        name,
        msg,
        now,
        room,
        active,
        id,
        now - 1400,
      ),
    );
  queries.push(
    sql(
      'SELECT seq,sender,name,body,sent FROM garden_chat WHERE room=? AND sent>? ORDER BY seq DESC LIMIT 30',
      room,
      recent,
    ),
  );
  if (data.browse)
    queries.push(
      sql(
        'SELECT id,name,scene FROM gardens WHERE id<>? AND room=id AND seen>? ORDER BY seen DESC LIMIT 50',
        id,
        active,
      ),
    );
  if (Math.random() < 0.05)
    queries.push(
      sql('DELETE FROM gardens WHERE seen<?', active),
      sql('DELETE FROM garden_chat WHERE sent<?', recent),
    );
  const result = await db.batch(queries);
  const unpack = (row) => ({ ...row, scene: JSON.parse(row.scene) });
  const owner = result[1].results[0];
  if (!owner) return reply({ error: 'closed' }, 404);
  if (msg && !result[3].results.length) return reply({ error: 'slow' }, 429);
  const idx = msg ? 4 : 3;
  return reply({
    id,
    now,
    owner: unpack(owner),
    guests: result[2].results.map(unpack),
    messages: result[idx].results.reverse(),
    farms: data.browse
      ? result[idx + 1].results.map((row) => {
          const { looks, wear, activity, level } = JSON.parse(row.scene);
          return { id: row.id, name: row.name, looks, wear, activity, level };
        })
      : undefined,
  });
}
