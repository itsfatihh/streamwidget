type Token = { value: string; until: number };
let cached: Token | undefined;
let pending: Promise<Token> | undefined;

async function issue(client_id: string, client_secret: string): Promise<Token> {
  const res = await fetch('https://id.kick.com/oauth/token', {
    method: 'POST', cache: 'no-store', redirect: 'error',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id, client_secret, grant_type: 'client_credentials' }),
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) throw Error('OAuth');
  const data = await res.json();
  if (typeof data.access_token !== 'string' || !data.access_token) throw Error('OAuth');
  cached = { value: data.access_token, until: Date.now() + (Number(data.expires_in) - 60) * 1000 };
  return cached;
}

function fail(reason: string, status: number) {
  return Response.json({ subscribers_count: null, reason }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(req: Request) {
  const channel = new URL(req.url).searchParams.get('channel')?.trim().toLowerCase();
  if (!channel || !/^[a-z0-9_-]{1,25}$/.test(channel)) return fail('invalid_channel', 400);
  // Both server-only credentials must be configured on the Production deployment.
  const id = process.env.KICK_CLIENT_ID?.trim();
  const secret = process.env.KICK_CLIENT_SECRET?.trim();
  if (!id || !secret) return fail('not_configured', 503);
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const token = cached && cached.until > Date.now() ? cached :
        await (pending ??= issue(id, secret).finally(() => { pending = undefined; }));
      const res = await fetch('https://api.kick.com/public/v1/channels?slug=' + encodeURIComponent(channel), {
        headers: { Authorization: 'Bearer ' + token.value, Accept: 'application/json' },
        redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(3500),
      });
      if (res.status === 401) {
        if (cached === token) cached = undefined;
        continue;
      }
      if (!res.ok) return fail('upstream', 502);
      const { data } = await res.json();
      if (!Array.isArray(data)) return fail('invalid_response', 502);
      const row = data.find(item => item?.slug?.toLowerCase() === channel);
      if (!row) return fail('channel_not_found', 404);
      const count = row.active_subscribers_count;
      if (new URL(req.url).searchParams.get('metrics') === '1') {
        const stream = row.stream;
        const live = stream?.is_live === true;
        const viewers = stream?.viewer_count;
        return Response.json({
          live,
          viewers: live && Number.isSafeInteger(viewers) && viewers >= 0 ? viewers : null,
          start: live && typeof stream.start_time === 'string' ? stream.start_time : null,
          subs: Number.isSafeInteger(count) && count >= 0 ? count : null,
        }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=20' } });
      }
      if (!Number.isSafeInteger(count) || count < 0) return fail('count_unavailable', 200);
      return Response.json({ subscribers_count: count }, {
        headers: { 'Cache-Control': 'public, max-age=0, s-maxage=25' },
      });
    }
    return fail('authorization', 502);
  } catch {
    return fail('upstream', 502);
  }
}
