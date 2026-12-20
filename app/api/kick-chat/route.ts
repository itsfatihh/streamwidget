import { parsePin } from '@/lib/parsePin';
import { kickData } from '@/lib/kickData';
export async function GET(req: Request) {
  const channel = new URL(req.url).searchParams.get('channel')?.trim().toLowerCase();
  if (!channel || !/^[a-z0-9_-]{1,50}$/.test(channel))
    return Response.json({ success: false }, { status: 400 });
  try {
    const info = await kickData(channel, 60);
    const id = Number(info.id);
    if (!Number.isSafeInteger(id) || id <= 0 || (info.slug && info.slug.toLowerCase() !== channel))
      throw Error('channel');
    const data = await kickData(id + '/messages', 3);
    if(new URL(req.url).searchParams.get('pin')==='1'){
      const pin=parsePin(data.pinned_message);
      return Response.json({success:true,messages:[],pin:pin?{id:pin.id,content:pin.content,sender:{username:pin.username}}:pin});
    }
    const rows = data.messages;
    if (!Array.isArray(rows)) throw Error();
    const messages = rows.slice(0, 50).map((m) => ({
      id: m.id,
      content: m.content,
      createdAt: Date.parse(m.created_at),
      sender: {
        username: m.sender?.username,
        identity: {
          color: m.sender?.identity?.color,
          badges: m.sender?.identity?.badges,
          badges_v2: m.sender?.identity?.badges_v2 ?? m.sender?.badges_v2,
        },
      },
    }));
    return Response.json({ success: true, messages });
  } catch (error) {
    return Response.json(
      { success: false, messages: [] },
      { status: error instanceof Error && error.message === '404' ? 404 : 502 },
    );
  }
}
