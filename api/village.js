// Keep one village for both web addresses. Do not forward browser cookies or credentials.
const service = new URL('https://che-farm-long-coc.kh-ng-gian-l-4301.chatgpt.site/api/village');
const reply = (body, status) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request) {
    const method = request.method;
    if (method !== 'GET' && method !== 'POST') return reply({ error: 'method' }, 405);
    const headers = new Headers({ 'X-Farm': request.headers.get('X-Farm') || '' });
    if (method === 'POST') {
      if (request.headers.get('Origin') !== new URL(request.url).origin)
        return reply({ error: 'origin' }, 403);
      headers.set('Origin', service.origin);
      headers.set('X-Day', request.headers.get('X-Day') || '');
      headers.set('X-Harvest', request.headers.get('X-Harvest') || '');
    }
    try {
      const result = await fetch(service, {
        method,
        headers,
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(6000),
      });
      if (!result.headers.get('Content-Type')?.includes('application/json'))
        return reply({ error: 'unavailable' }, 502);
      return reply(await result.json(), result.status);
    } catch {
      return reply({ error: 'unavailable' }, 503);
    }
  },
};
