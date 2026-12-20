function objectValue(raw: unknown): Record<string, unknown> {
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return value && typeof value === 'object' ? value as Record<string,unknown> : {};
  } catch { return {}; }
}

export function parsePin(raw:unknown) {
  if(raw===null)return null;
  const envelope=objectValue(raw);
  const msg=objectValue(envelope.message??envelope);
  const sender=objectValue(msg.sender);
  if(!msg.id || typeof msg.content!=='string')return undefined;
  return {id:String(msg.id),content:msg.content,username:typeof sender.username==='string'?sender.username:''};
}
