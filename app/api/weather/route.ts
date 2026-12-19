import { isIP } from 'node:net';

async function read(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(5500), cache: 'no-store' });
  if (!res.ok) throw Error();
  return res.json();
}

export async function GET(req: Request) {
  const name = new URL(req.url).searchParams.get('city')?.trim();
  let city = name,
    country = '';
  try {
    let lat, lon;
    if (name) {
      const result = (
        await read(
          'https://geocoding-api.open-meteo.com/v1/search?count=1&name=' +
            encodeURIComponent(name.slice(0, 80)),
        )
      ).results?.[0];
      if (!result) throw Error();
      ({ latitude: lat, longitude: lon, name: city, country_code: country } = result);
    } else {
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip');
      if (!ip || !isIP(ip) || ip === '::1' || ip === '127.0.0.1') throw Error();
      const geo = await read('https://ipwho.is/' + encodeURIComponent(ip));
      if (!geo.success) throw Error();
      ({ latitude: lat, longitude: lon, city, country_code: country } = geo);
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw Error();
    const current = (
      await read(
        'https://api.open-meteo.com/v1/forecast?latitude=' +
          lat +
          '&longitude=' +
          lon +
          '&current_weather=true',
      )
    ).current_weather;
    if (!Number.isFinite(current?.temperature)) throw Error();
    const code = current.weathercode;
    const icon =
      code === 0
        ? '☀️'
        : code < 3
          ? '🌤️'
          : code === 3
            ? '☁️'
            : code < 50
              ? '🌫️'
              : code >= 95
                ? '⛈️'
                : (code >= 71 && code <= 77) || code >= 85
                  ? '❄️'
                  : '🌧️';
    return Response.json({ city, country, temp: Math.round(current.temperature), icon });
  } catch {
    return Response.json({ city, country, temp: null, icon: '' }, { status: 502 });
  }
}
