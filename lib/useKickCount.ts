import { useEffect, useState } from 'react';

export function useKickCount(
  channel: string,
  field: 'followers_count' | 'subscribers_count',
  manual?: string,
) {
  const [result, setResult] = useState<{ channel: string; count: number | null }>();
  const override = manual?.trim();
  useEffect(() => {
    if (override || !channel) return;
    let stopped = false;
    let timer = setTimeout(update, 350);
    async function update() {
      let count = null;
      try {
        const endpoint = field === 'subscribers_count' ? '/api/kick-subs' : '/api/kick';
        const res = await fetch(endpoint + '?channel=' + encodeURIComponent(channel), {
          signal: AbortSignal.timeout(15000),
        });
        if (res.ok) count = (await res.json())[field];
      } catch {}
      if (stopped) return;
      setResult({ channel, count: Number.isSafeInteger(count) ? count : null });
      timer = setTimeout(update, 30000);
    }
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [channel, field, override]);
  if (override)
    return /^\d+$/.test(override) && Number.isSafeInteger(Number(override)) ? Number(override) : null;
  return result?.channel === channel ? result.count : undefined;
}
