export async function GET(req: Request) {
  const channel = new URL(req.url).searchParams.get('channel')?.trim().toLowerCase();
  if (!channel || !/^[a-z0-9_-]{1,50}$/.test(channel))
    return Response.json({ success: false }, { status: 400 });
  try {
    const res = await fetch('https://kick.com/api/v2/channels/' + channel + '/messages', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 4 },
    });
    if (!res.ok) throw Error();
    const data = await res.json();
    const rows = data.data?.messages ?? data.messages;
    if (!Array.isArray(rows)) throw Error();
    const messages = rows.slice(0, 50).map((m) => ({
      id: m.id,
      content: m.content,
      createdAt: Date.parse(m.created_at),
      sender: {
        username: m.sender?.username,
        identity: { color: m.sender?.identity?.color, badges: m.sender?.identity?.badges },
      },
    }));
    return Response.json({ success: true, messages });
  } catch {
    return Response.json({ success: false, messages: [] }, { status: 502 });
  }
}
