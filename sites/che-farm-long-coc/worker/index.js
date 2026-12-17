// The build includes the game and the opt-in garden service.
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const reply = (data, status = 200) => Response.json(data, { status, headers });

async function village(request, db) {
  const farm = request.headers.get('X-Farm');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(farm))
    return reply({ error: 'farm' }, 400);
  const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const query = db
    .prepare(
      `SELECT count(*) AS farms, coalesce(sum(amount),0) AS total,
      coalesce(max(CASE WHEN farm = ? THEN amount END),0) AS mine
      FROM village_harvest WHERE day = ?`,
    )
    .bind(farm, day);
  let summary;
  if (request.method === 'POST') {
    const origin = request.headers.get('Origin');
    if (origin !== new URL(request.url).origin) return reply({ error: 'origin' }, 403);
    if (request.headers.get('X-Day') !== day) return reply({ error: 'day', day }, 409);
    const amount = Number(request.headers.get('X-Harvest'));
    if (!Number.isInteger(amount) || amount < 1 || amount > 10)
      return reply({ error: 'amount' }, 400);
    // The highest cumulative count wins, including retries and out-of-order requests.
    const results = await db.batch([
      db.prepare('DELETE FROM village_harvest WHERE day < ?').bind(day),
      db
        .prepare(
          `INSERT INTO village_harvest(day, farm, amount) VALUES (?, ?, ?)
        ON CONFLICT(day, farm) DO UPDATE SET amount = excluded.amount
        WHERE excluded.amount > village_harvest.amount`,
        )
        .bind(day, farm, amount),
      query,
    ]);
    summary = results[2].results[0];
  } else if (request.method === 'GET') summary = await query.first();
  else return reply({ error: 'method' }, 405);
  return reply({ day, ...summary });
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/village' || path === '/api/garden') {
      try {
        if (path === '/api/garden') return await social(request, env.DB);
        return await village(request, env.DB);
      } catch {
        return reply({ error: 'unavailable' }, 503);
      }
    }
    if (path !== '/' && path !== '/index.html') return new Response(null, { status: 404 });
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
    return new Response(request.method === 'HEAD' ? null : game, {
      headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
};
