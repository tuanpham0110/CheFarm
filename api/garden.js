const endpoint = new URL('https://che-farm-long-coc.kh-ng-gian-l-4301.chatgpt.site/api/garden');
const respond = (body, status) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request) {
    if (request.method !== 'POST') return respond({ error: 'method' }, 405);
    if (request.headers.get('origin') !== new URL(request.url).origin)
      return respond({ error: 'origin' }, 403);
    if (
      !request.headers.get('content-type')?.startsWith('application/json') ||
      Number(request.headers.get('content-length')) > 4096
    )
      return respond({ error: 'format' }, 400);
    try {
      const body = await request.text();
      if (body.length > 4096) return respond({ error: 'size' }, 413);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Origin: endpoint.origin, 'Content-Type': 'application/json' },
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(6500),
      });
      return respond(await response.json(), response.status);
    } catch {
      return respond({ error: 'unavailable' }, 503);
    }
  },
};
