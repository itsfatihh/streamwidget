function count(...values: unknown[]) {
  for (const value of values) {
    if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) continue;
    if (Number.isSafeInteger(Number(value)) && Number(value) >= 0) return Number(value);
  }
  return null;
}

export async function GET(req: Request) {
  const channel = new URL(req.url).searchParams.get('channel')?.trim().toLowerCase();
  if (!channel || !/^[a-z0-9_-]{1,50}$/.test(channel)) return Response.json({}, { status: 400 });
  try {
    const res = await fetch('https://kick.com/api/v2/channels/' + channel, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 10 },
    });
    if (!res.ok) return Response.json({}, { status: res.status === 404 ? 404 : 502 });
    const body = await res.json();
    const data = body.data ?? body;
    return Response.json({
      chatroom_id: count(data.chatroom?.id, data.chatroom_id),
      followers_count: count(data.followersCount, data.followers_count, data.user?.followers_count),
      subscribers_count: count(data.subscribers_count, data.subscriber_count),
      pusher_key: process.env.KICK_PUSHER_KEY || 'eb1d5f28308142977d07',
    });
  } catch {
    return Response.json({}, { status: 502 });
  }
}
