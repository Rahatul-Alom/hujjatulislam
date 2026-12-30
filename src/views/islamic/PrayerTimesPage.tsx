'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Compass, LocateFixed, MapPin, Sunrise, Sunset, Moon, Clock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ToolHeader } from '../../components/islamic/ToolHeader';
import {
  CITIES,
  METHODS,
  MethodKey,
  AsrKey,
  PRAYER_ORDER,
  PrayerName,
  calcPrayerTimes,
  civilDate,
  distanceToKaaba,
  qiblaBearing,
  tzOffsetHours,
} from '../../lib/islamic/prayer';
import { hijriLong, localDigits } from '../../lib/islamic/hijri';
import type { Language } from '../../lib/translations';

const TX: Record<
  Language,
  {
    title: string;
    subtitle: string;
    city: string;
    myLocation: string;
    locating: string;
    locError: string;
    method: string;
    asr: string;
    hanafi: string;
    standard: string;
    next: string;
    in: string;
    names: Record<PrayerName, string>;
    sehri: string;
    iftar: string;
    tahajjud: string;
    qibla: string;
    qiblaNote: (deg: string, km: string) => string;
    useCompass: string;
    compassOn: string;
    note: string;
    today: string;
  }
> = {
  bn: {
    title: 'নামাজের সময়সূচি',
    subtitle: 'আপনার শহরের আজকের ওয়াক্তসমূহ, সাহরি-ইফতারের সময় ও কিবলার দিক — সম্পূর্ণ আপনার ডিভাইসেই হিসাব করা।',
    city: 'শহর',
    myLocation: 'আমার অবস্থান',
    locating: 'অবস্থান খোঁজা হচ্ছে…',
    locError: 'অবস্থান পাওয়া যায়নি। তালিকা থেকে শহর বেছে নিন।',
    method: 'হিসাব পদ্ধতি',
    asr: 'আসর',
    hanafi: 'হানাফি',
    standard: 'শাফেয়ি/মালেকি/হাম্বলি',
    next: 'পরবর্তী ওয়াক্ত',
    in: 'বাকি',
    names: { fajr: 'ফজর', sunrise: 'সূর্যোদয়', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'এশা' },
    sehri: 'সাহরির শেষ সময়',
    iftar: 'ইফতার',
    tahajjud: 'রাতের শেষ তৃতীয়াংশ',
    qibla: 'কিবলার দিক',
    qiblaNote: (d, k) => `উত্তর দিক থেকে ঘড়ির কাঁটার দিকে ${d}° — কাবা শরিফ প্রায় ${k} কিমি দূরে।`,
    useCompass: 'ফোনের কম্পাস ব্যবহার করুন',
    compassOn: 'ফোন সমতলে রাখুন; সবুজ তীর কিবলা দেখাবে।',
    note: 'সময়গুলো জ্যোতির্বিদ্যার মানসম্মত পদ্ধতিতে হিসাবকৃত; স্থানীয় মসজিদের সময়সূচির সাথে ১–৩ মিনিট পার্থক্য হতে পারে। সতর্কতার জন্য সাহরি কয়েক মিনিট আগে শেষ করুন।',
    today: 'আজ',
  },
  ar: {
    title: 'مواقيت الصلاة',
    subtitle: 'مواقيت اليوم في مدينتك ووقت السحور والإفطار واتجاه القبلة — تُحسب بالكامل على جهازك.',
    city: 'المدينة',
    myLocation: 'موقعي',
    locating: 'جارٍ تحديد الموقع…',
    locError: 'تعذّر تحديد الموقع. اختر مدينة من القائمة.',
    method: 'طريقة الحساب',
    asr: 'العصر',
    hanafi: 'الحنفي',
    standard: 'الجمهور',
    next: 'الصلاة القادمة',
    in: 'بعد',
    names: { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' },
    sehri: 'نهاية السحور',
    iftar: 'الإفطار',
    tahajjud: 'الثلث الأخير من الليل',
    qibla: 'اتجاه القبلة',
    qiblaNote: (d, k) => `${d}° من الشمال باتجاه عقارب الساعة — تبعد الكعبة المشرفة نحو ${k} كم.`,
    useCompass: 'استخدم بوصلة الهاتف',
    compassOn: 'ضع الهاتف أفقيًا؛ السهم الأخضر يشير إلى القبلة.',
    note: 'المواقيت محسوبة فلكيًا وقد تختلف دقيقة إلى ثلاث دقائق عن تقويم المسجد المحلي. احتط بإنهاء السحور قبل الفجر بدقائق.',
    today: 'اليوم',
  },
  en: {
    title: 'Prayer Times',
    subtitle: "Today's prayer times for your city, suhoor & iftar and the Qibla direction — calculated entirely on your device.",
    city: 'City',
    myLocation: 'My location',
    locating: 'Locating…',
    locError: 'Could not get your location. Pick a city from the list.',
    method: 'Calculation method',
    asr: 'Asr',
    hanafi: 'Hanafi',
    standard: "Shafi'i / Maliki / Hanbali",
    next: 'Next prayer',
    in: 'in',
    names: { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' },
    sehri: 'Suhoor ends',
    iftar: 'Iftar',
    tahajjud: 'Last third of the night',
    qibla: 'Qibla direction',
    qiblaNote: (d, k) => `${d}° clockwise from true north — the Ka'bah is about ${k} km away.`,
    useCompass: 'Use phone compass',
    compassOn: 'Hold the phone flat; the green arrow points to the Qibla.',
    note: 'Times are calculated astronomically and may differ by 1–3 minutes from your local mosque. To be safe, finish suhoor a few minutes before Fajr.',
    today: 'Today',
  },
};

const LOCALE: Record<Language, string> = { bn: 'bn-BD', ar: 'ar-SA', en: 'en-GB' };
const STORE = 'albayan_prayer_v1';

interface Place {
  cityId: string | null; // null = GPS position
  lat: number;
  lng: number;
  tz: string | null; // null = device time zone
  label?: string;
}

export const PrayerTimesPage: React.FC = () => {
  const { language } = useLanguage();
  const tx = TX[language];
  const [mounted, setMounted] = useState(false);
  const [place, setPlace] = useState<Place>(() => {
    const c = CITIES[0];
    return { cityId: c.id, lat: c.lat, lng: c.lng, tz: c.tz };
  });
  const [method, setMethod] = useState<MethodKey>('karachi');
  const [asr, setAsr] = useState<AsrKey>('hanafi');
  const [now, setNow] = useState(() => new Date());
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [heading, setHeading] = useState<number | null>(null);

  // restore saved choice
  useEffect(() => {
    setMounted(true);
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (saved?.place) setPlace(saved.place);
      if (saved?.method && METHODS[saved.method as MethodKey]) setMethod(saved.method);
      if (saved?.asr) setAsr(saved.asr);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ place, method, asr }));
    } catch {
      /* ignore */
    }
  }, [place, method, asr, mounted]);

  // live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const pickCity = (id: string) => {
    const c = CITIES.find((x) => x.id === id);
    if (!c) return;
    setPlace({ cityId: c.id, lat: c.lat, lng: c.lng, tz: c.tz });
    setMethod(c.method);
    setAsr(c.asr);
    setLocError('');
  };

  const locate = () => {
    if (!navigator.geolocation) return setLocError(tx.locError);
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPlace({ cityId: null, lat: pos.coords.latitude, lng: pos.coords.longitude, tz: null });
        setLocating(false);
      },
      () => {
        setLocError(tx.locError);
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 }
    );
  };

  const tzName = place.tz;
  const day = civilDate(tzName, now);
  const dayKey = `${day.y}-${day.m}-${day.d}`;
  const times = useMemo(() => {
    const offset = tzName ? tzOffsetHours(tzName, now) : -now.getTimezoneOffset() / 60;
    return calcPrayerTimes({ lat: place.lat, lng: place.lng, tz: offset, ...day, method, asr });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.lat, place.lng, tzName, dayKey, method, asr]);

  const tomorrowFajr = useMemo(() => {
    const d = new Date(now.getTime() + 86400000);
    const c = civilDate(tzName, d);
    const offset = tzName ? tzOffsetHours(tzName, d) : -d.getTimezoneOffset() / 60;
    return calcPrayerTimes({ lat: place.lat, lng: place.lng, tz: offset, ...c, method, asr }).fajr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.lat, place.lng, tzName, dayKey, method, asr]);

  const fmt = (d: Date) =>
    d.toLocaleTimeString(LOCALE[language], {
      hour: 'numeric',
      minute: '2-digit',
      ...(tzName ? { timeZone: tzName } : {}),
    });

  // current & next prayer (sunrise is not a prayer)
  const prayers = PRAYER_ORDER.filter((p) => p !== 'sunrise');
  const upcoming = prayers.find((p) => times[p].getTime() > now.getTime());
  const nextName: PrayerName = upcoming || 'fajr';
  const nextAt = upcoming ? times[upcoming] : tomorrowFajr;
  const current = [...prayers].reverse().find((p) => times[p].getTime() <= now.getTime()) || 'isha';
  const left = Math.max(0, nextAt.getTime() - now.getTime());
  const hh = Math.floor(left / 3600000);
  const mm = Math.floor((left % 3600000) / 60000);
  const ss = Math.floor((left % 60000) / 1000);
  const countdown = localDigits(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, language);

  const bearing = qiblaBearing(place.lat, place.lng);
  const km = Math.round(distanceToKaaba(place.lat, place.lng));
  const arrow = heading === null ? bearing : bearing - heading;

  const enableCompass = async () => {
    const DOE: any = (window as any).DeviceOrientationEvent;
    try {
      if (DOE && typeof DOE.requestPermission === 'function') {
        const res = await DOE.requestPermission();
        if (res !== 'granted') return;
      }
    } catch {
      return;
    }
    const handler = (e: any) => {
      const h = typeof e.webkitCompassHeading === 'number' ? e.webkitCompassHeading : e.absolute && e.alpha !== null ? 360 - e.alpha : null;
      if (h !== null) setHeading(h);
    };
    window.addEventListener('deviceorientationabsolute', handler as any, true);
    window.addEventListener('deviceorientation', handler as any, true);
  };

  const placeLabel = place.cityId
    ? CITIES.find((c) => c.id === place.cityId)?.name[language]
    : `${tx.myLocation} (${place.lat.toFixed(2)}, ${place.lng.toFixed(2)})`;

  return (
    <div className="pb-20">
      <ToolHeader glyph="ص" title={tx.title} subtitle={tx.subtitle} kicker={mounted ? hijriLong(now, language) : undefined}>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <label className="flex-1 text-xs text-emerald-100/80 space-y-1">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {tx.city}</span>
            <select
              value={place.cityId || ''}
              onChange={(e) => pickCity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-md bg-emerald-900/70 border border-emerald-700 text-stone-100 text-sm focus:outline-none focus:border-amber-300"
            >
              {!place.cityId && <option value="">{tx.myLocation}</option>}
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name[language]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={locate}
            disabled={locating}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-amber-400 text-stone-900 text-sm font-semibold hover:bg-amber-300 transition-all active:scale-95 disabled:opacity-70"
          >
            <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
            {locating ? tx.locating : tx.myLocation}
          </button>
        </div>
        {locError && <p className="mt-2 text-xs text-rose-200">{locError}</p>}
      </ToolHeader>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative space-y-8">
        {/* Next prayer hero */}
        <div className="anim-fade-up bg-white border border-stone-200 rounded-md shadow-sm p-6 sm:p-8 grid sm:grid-cols-2 gap-6 items-center">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-stone-500 font-semibold">{tx.next}</p>
            <p className="font-editorial text-4xl font-bold text-emerald-950">{mounted ? tx.names[nextName] : '—'}</p>
            <p className="text-sm text-stone-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> {placeLabel}
            </p>
          </div>
          <div className="sm:text-end space-y-1">
            <p className="text-xs text-stone-500">{mounted ? `${fmt(nextAt)} · ${tx.in}` : ''}</p>
            <p className="font-mono text-4xl sm:text-5xl font-bold tabular-nums text-stone-900 tracking-tight" aria-live="off">
              {mounted ? countdown : '--:--:--'}
            </p>
          </div>
        </div>

        {/* Times grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 stagger">
          {PRAYER_ORDER.map((p) => {
            const active = mounted && p === current;
            return (
              <div
                key={p}
                className={`rounded-md border p-4 text-center transition-all ${
                  active
                    ? 'bg-emerald-900 border-emerald-900 text-white shadow-lg scale-[1.03]'
                    : p === 'sunrise'
                      ? 'bg-amber-50/60 border-amber-200/70 text-stone-700'
                      : 'bg-white border-stone-200 text-stone-800 card-lift'
                }`}
              >
                <p className={`text-xs font-semibold uppercase tracking-wider ${active ? 'text-amber-200' : 'text-stone-500'}`}>{tx.names[p]}</p>
                <p className="mt-1 text-xl font-bold tabular-nums">{mounted ? fmt(times[p]) : '—'}</p>
              </div>
            );
          })}
        </div>

        {/* Ramadan / night */}
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Moon, label: tx.sehri, value: times.fajr },
            { icon: Sunset, label: tx.iftar, value: times.maghrib },
            { icon: Clock, label: tx.tahajjud, value: times.lastThird },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} data-reveal className="flex items-center gap-3 p-4 bg-white border border-stone-200 rounded-md">
              <span className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-900 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs text-stone-500">{label}</p>
                <p className="text-lg font-bold tabular-nums text-stone-900">{mounted ? fmt(value) : '—'}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Qibla + settings */}
        <div className="grid md:grid-cols-2 gap-6">
          <div data-reveal className="bg-white border border-stone-200 rounded-md p-6 space-y-4">
            <h2 className="font-editorial text-xl font-bold text-stone-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-900" /> {tx.qibla}
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-44 h-44 shrink-0 rounded-full border-2 border-stone-200 bg-gradient-to-b from-stone-50 to-white shadow-inner">
                {['N', 'E', 'S', 'W'].map((d, k) => (
                  <span
                    key={d}
                    className="absolute text-[12.5px] font-bold text-stone-400"
                    style={{
                      left: '50%',
                      top: '50%',
                      transform: `rotate(${k * 90 - (heading ?? 0)}deg) translateY(-76px) rotate(${-(k * 90 - (heading ?? 0))}deg) translate(-50%, -50%)`,
                    }}
                  >
                    {d}
                  </span>
                ))}
                <div
                  className="absolute inset-0 flex items-center justify-center transition-transform duration-700 ease-out"
                  style={{ transform: `rotate(${arrow}deg)` }}
                >
                  <div className="relative h-32 w-2">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-r-[10px] border-b-[18px] border-l-transparent border-r-transparent border-b-emerald-700" />
                    <div className="absolute top-4 bottom-1/2 left-1/2 -translate-x-1/2 w-1.5 rounded-full bg-emerald-700" />
                    <div className="absolute top-1/2 bottom-2 left-1/2 -translate-x-1/2 w-1.5 rounded-full bg-stone-300" />
                  </div>
                </div>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-stone-800 border-2 border-white" />
              </div>
              <div className="space-y-3 text-sm text-stone-600">
                <p className="text-3xl font-bold text-emerald-950 tabular-nums">{localDigits(bearing.toFixed(0), language)}°</p>
                <p>{tx.qiblaNote(localDigits(bearing.toFixed(1), language), localDigits(km.toLocaleString('en-US'), language))}</p>
                {heading === null ? (
                  <button type="button" onClick={enableCompass} className="text-xs font-semibold text-emerald-900 underline">
                    {tx.useCompass}
                  </button>
                ) : (
                  <p className="text-xs text-emerald-800">{tx.compassOn}</p>
                )}
              </div>
            </div>
          </div>

          <div data-reveal className="bg-white border border-stone-200 rounded-md p-6 space-y-4 text-sm">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-stone-600">{tx.method}</span>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as MethodKey)}
                className="w-full px-3 py-2 border border-stone-200 rounded-md bg-white focus:outline-none focus:border-emerald-800"
              >
                {(Object.keys(METHODS) as MethodKey[]).map((k) => (
                  <option key={k} value={k}>
                    {METHODS[k].name[language]}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="space-y-1">
              <legend className="text-xs font-semibold text-stone-600">{tx.asr}</legend>
              <div className="flex gap-2">
                {(['hanafi', 'standard'] as AsrKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setAsr(k)}
                    aria-pressed={asr === k}
                    className={`flex-1 px-3 py-2 rounded-md border text-xs font-semibold transition-all ${
                      asr === k ? 'bg-emerald-900 text-white border-emerald-900' : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    {k === 'hanafi' ? tx.hanafi : tx.standard}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="text-xs text-stone-500 leading-relaxed flex gap-2">
              <Sunrise className="w-4 h-4 shrink-0 text-amber-600" />
              {tx.note}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
