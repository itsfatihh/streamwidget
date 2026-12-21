'use client';

import {tripMeter} from '@/lib/tripMeter';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function GpsTrackerContent() {
  const searchParams = useSearchParams();
  const initialSession = searchParams.get('session') || '';

  const [session, setSession] = useState(initialSession);
  const [isTracking, setIsTracking] = useState(false);
  const [status, setStatus] = useState<string>('Hazır');
  const [gpsData, setGpsData] = useState<{
    lat: number;
    lng: number;
    speed: number; distance:number;
    heading: number;
    accuracy: number;
  }>({
    lat: 0,
    lng: 0,
    speed: 0, distance:0,
    heading: 0,
    accuracy: 0,
  });
  const [lastSent, setLastSent] = useState<string>('--');

  useEffect(() => {
    if (!isTracking) return;
    const headers = { 'x-gps-session': session, 'Content-Type': 'application/json' };
    let active = true;
    let sending = false;
    const measure=tripMeter();

    let lock: WakeLockSentinel | undefined;
    navigator.wakeLock
      ?.request('screen')
      .then((value) => {
        if (active) lock = value;
        else void value.release();
      })
      .catch(() => {});
    async function send() {
      if (sending || !active) return;
      sending = true;
      try {
        const pos = await new Promise<GeolocationPosition>((ok, fail) =>
          navigator.geolocation.getCurrentPosition(ok, fail, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 2000,
          }),
        );
        if (!active) return;
        const { latitude: lat, longitude: lng, heading, accuracy } = pos.coords;
        const point = {
          lat,
          lng,
          ...measure(pos),
          heading: Math.round(heading || 0),
          accuracy: Math.round(accuracy),
        };
        setGpsData(point);
        const res = await fetch('/api/gps', {
          method: 'POST',
          headers,
          body: JSON.stringify(point),
          signal: AbortSignal.timeout(6000),
        });
        if (!active) return;
        if (!res.ok) throw Error();
        setLastSent(new Date().toLocaleTimeString('tr-TR'));
        setStatus('Canlı');
      } catch (error) {
        if (!active) return;
        if ((error as GeolocationPositionError).code === 1) {
          setStatus('GPS izni verilmedi');
          setIsTracking(false);
        } else setStatus('GPS veya bağlantı hatası, tekrar deneniyor');
      } finally {
        sending = false;
      }
    }
    send();
    const timer = setInterval(send, 4000);
    return () => {
      active = false;
      clearInterval(timer);
      void lock?.release();
      fetch('/api/gps', { method: 'DELETE', headers, keepalive: true }).catch(() => {});
    };
  }, [isTracking, session]);

  const startTracking = () => {
    if (!navigator.geolocation || !/^[a-f0-9-]{36}$/.test(session)) {
      setStatus('Widget ayarlarından özel GPS bağlantısını açın');
      return;
    }
    setStatus('Konum bekleniyor…');
    setIsTracking(true);
  };
  const stopTracking = () => {
    setIsTracking(false);
    setStatus('Durduruldu');
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-white flex flex-col items-center justify-between p-6 font-sans select-none">
      <header className="w-full max-w-md flex items-center justify-between py-4 border-b border-white/10">
        <div>
          <h1 className="text-xl font-black tracking-tight text-emerald-400">STREAMWIDGET GPS</h1>
          <p className="text-xs text-white/50">Canlı Mobil Radar Vericisi</p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${isTracking ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`}
          />
          <span className="text-xs font-bold font-mono uppercase">{isTracking ? 'ONLINE' : 'OFFLINE'}</span>
        </div>
      </header>

      <main className="w-full max-w-md my-auto space-y-5">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-3">
          <label className="text-xs font-bold text-white/60 uppercase tracking-wider block">
            Özel GPS oturumu • paylaşmayın
          </label>
          <input
            type="text"
            value={session}
            disabled={isTracking}
            onChange={(e) => setSession(e.target.value)}
            className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-base font-bold text-white focus:outline-none focus:border-emerald-400 disabled:opacity-60"
            placeholder="GPS oturum kodu"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 text-center font-bold">Mesafe · {(gpsData.distance/1000).toFixed(2)} km</div>
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-center">
            <span className="text-[10px] font-bold text-white/40 uppercase">Anlık Hız</span>
            <div className="text-3xl font-black font-mono text-emerald-400 mt-1">{gpsData.speed}</div>
            <span className="text-[10px] text-white/50 font-bold">KM/H</span>
          </div>
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-center">
            <span className="text-[10px] font-bold text-white/40 uppercase">Pusula Açısı</span>
            <div className="text-3xl font-black font-mono text-white mt-1">{gpsData.heading}°</div>
            <span className="text-[10px] text-white/50 font-bold">YÖN</span>
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-2 text-xs font-mono">
          <div className="flex justify-between">
            <span className="text-white/40">Durum:</span>
            <span className="font-bold text-emerald-400">{status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Koordinat:</span>
            <span className="text-white/80">
              {lastSent !== '--' ? `${gpsData.lat.toFixed(5)}, ${gpsData.lng.toFixed(5)}` : '--'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Son Gönderim:</span>
            <span className="text-white/80">{lastSent}</span>
          </div>
        </div>

        <button
          onClick={isTracking ? stopTracking : startTracking}
          className={`w-full py-4 rounded-2xl font-black text-lg tracking-wider transition-all duration-300 shadow-xl ${
            isTracking
              ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'
              : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-emerald-500/20'
          }`}
        >
          {isTracking ? 'GPS TAKİBİNİ DURDUR' : 'KONUMU BAŞLAT'}
        </button>
      </main>

      <footer className="w-full max-w-md text-center py-3 text-[11px] text-white/30 border-t border-white/5">
        StreamWidget GPS Transmitter • Ekranı açık ve bu sekmeyi ön planda tutun
      </footer>
    </div>
  );
}

export default function GpsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07090e] text-white flex items-center justify-center">
          Yükleniyor...
        </div>
      }
    >
      <GpsTrackerContent />
    </Suspense>
  );
}
