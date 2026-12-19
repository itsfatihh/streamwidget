export async function kickData(path: string, seconds: number) {
  const res = await fetch('https://kick.com/api/v2/channels/' + path, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(4500),
    next: { revalidate: seconds },
  });
  if (!res.ok) throw new Error(String(res.status));
  const body = await res.json();
  return body.data ?? body;
}
