type Fix = { distance:number; lat: number; lng: number; speed: number; updatedAt: number };
const shared = globalThis as typeof globalThis & { gpsFixes?: Map<string, Fix> };
const local = (shared.gpsFixes ??= new Map<string, Fix>());
const ttl = 20;
const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

async function storage(key: string, value?: Fix | null): Promise<Fix | null> {
  if (url || token) {
    if (!url || !token) throw Error();
    const command =
      value === undefined
        ? ['GET', key]
        : value === null
          ? ['DEL', key]
          : ['SET', key, JSON.stringify(value), 'EX', ttl];
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw Error();
    const data = await res.json();
    if (data.error) throw Error();
    return value === undefined && data.result ? JSON.parse(data.result) : null;
  }
  for (const [k, v] of local) if (Date.now() - v.updatedAt >= ttl * 1000) local.delete(k);
  if (value === null) local.delete(key);
  else if (value) {
    if (local.size >= 2000 && !local.has(key)) throw Error();
    local.set(key, value);
  }
  return local.get(key) ?? null;
}

function session(req: Request) {
  const id = req.headers.get('x-gps-session') || '';
  return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)
    ? 'gps:' + id
    : null;
}

async function handle(req: Request) {
  const key = session(req);
  if (!key) return new Response(null, { status: 400 });
  try {
    if (req.method === 'GET') {
      const fix = await storage(key);
      return Response.json(
        fix && Date.now() - fix.updatedAt < ttl * 1000 ? { ...fix, status: 'live' } : { status: 'waiting' },
        { headers: { 'Cache-Control': 'private, no-store' } },
      );
    }
    if (req.method === 'DELETE') await storage(key, null);
    else {
      const body = await req.json().catch(() => null);
      const { lat, lng, speed = 0, distance = 0 } = body || {};
      if (![lat, lng, speed, distance].every(Number.isFinite) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || distance < 0 || speed < 0)
        return new Response(null, { status: 400 });
      await storage(key, { lat, lng, speed, distance, updatedAt: Date.now() });
    }
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
export { handle as POST, handle as GET, handle as DELETE };
