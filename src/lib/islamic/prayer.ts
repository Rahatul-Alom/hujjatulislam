/**
 * Prayer-time calculation (the classic astronomical method used by most Islamic calendars).
 * Pure functions, no network. Accuracy is typically within 1–2 minutes of official timetables;
 * local mosques may add a few minutes of caution (ihtiyat).
 */

export type MethodKey = 'karachi' | 'mwl' | 'isna' | 'egypt' | 'makkah';
export type AsrKey = 'hanafi' | 'standard';

export interface Method {
  fajr: number; // sun angle below horizon (degrees)
  isha: number | { minutes: number }; // angle, or minutes after maghrib
}

export const METHODS: Record<MethodKey, Method & { name: Record<'bn' | 'ar' | 'en', string> }> = {
  karachi: { fajr: 18, isha: 18, name: { bn: 'ইসলামিক বিশ্ববিদ্যালয়, করাচি (বাংলাদেশে প্রচলিত)', ar: 'جامعة العلوم الإسلامية بكراتشي', en: 'Univ. of Islamic Sciences, Karachi (used in Bangladesh)' } },
  mwl: { fajr: 18, isha: 17, name: { bn: 'মুসলিম ওয়ার্ল্ড লীগ', ar: 'رابطة العالم الإسلامي', en: 'Muslim World League' } },
  isna: { fajr: 15, isha: 15, name: { bn: 'ISNA (উত্তর আমেরিকা)', ar: 'الجمعية الإسلامية لأمريكا الشمالية', en: 'ISNA (North America)' } },
  egypt: { fajr: 19.5, isha: 17.5, name: { bn: 'মিশরীয় জেনারেল অথরিটি', ar: 'الهيئة المصرية العامة للمساحة', en: 'Egyptian General Authority' } },
  makkah: { fajr: 18.5, isha: { minutes: 90 }, name: { bn: 'উম্মুল কুরা, মক্কা', ar: 'أم القرى، مكة المكرمة', en: 'Umm al-Qura, Makkah' } },
};

export interface PrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  /** start of the last third of the night (for tahajjud) */
  lastThird: Date;
}

export const PRAYER_ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYER_ORDER)[number];

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const fix = (a: number, b: number) => {
  const v = a - b * Math.floor(a / b);
  return v < 0 ? v + b : v;
};
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));
const tan = (d: number) => Math.tan(rad(d));
const arcsin = (x: number) => deg(Math.asin(x));
const arccos = (x: number) => deg(Math.acos(x));
const arctan2 = (y: number, x: number) => deg(Math.atan2(y, x));
const arccot = (x: number) => deg(Math.atan(1 / x));

function julian(year: number, month: number, day: number): number {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
  const eqt = q / 15 - fix(RA, 24);
  const decl = arcsin(sin(e) * sin(L));
  return { decl, eqt };
}

export interface CalcInput {
  lat: number;
  lng: number;
  /** UTC offset in hours for that day (e.g. 6 for Dhaka) */
  tz: number;
  /** the civil date (y, m 1-12, d) in that place */
  y: number;
  m: number;
  d: number;
  method: MethodKey;
  asr: AsrKey;
}

export function calcPrayerTimes(i: CalcInput): PrayerTimes {
  const jd = julian(i.y, i.m, i.d) - i.lng / (15 * 24);
  const meth = METHODS[i.method];

  const midDay = (t: number) => fix(12 - sunPosition(jd + t).eqt, 24);
  const angleTime = (angle: number, t: number, ccw: boolean) => {
    const { decl } = sunPosition(jd + t);
    const noon = midDay(t);
    const v = (-sin(angle) - sin(decl) * sin(i.lat)) / (cos(decl) * cos(i.lat));
    const T = arccos(Math.max(-1, Math.min(1, v))) / 15;
    return noon + (ccw ? -T : T);
  };
  const asrTime = (factor: number, t: number) => {
    const { decl } = sunPosition(jd + t);
    const angle = -arccot(factor + tan(Math.abs(i.lat - decl)));
    return angleTime(angle, t, false);
  };

  // first approximation (day portions), then one refinement — standard practice
  let times = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
  for (let k = 0; k < 2; k++) {
    const p = (h: number) => h / 24;
    times = {
      fajr: angleTime(meth.fajr, p(times.fajr), true),
      sunrise: angleTime(0.833, p(times.sunrise), true),
      dhuhr: midDay(p(times.dhuhr)),
      asr: asrTime(i.asr === 'hanafi' ? 2 : 1, p(times.asr)),
      sunset: angleTime(0.833, p(times.sunset), false),
      isha: typeof meth.isha === 'number' ? angleTime(meth.isha, p(times.isha), false) : times.isha,
    };
  }

  const shift = i.tz - i.lng / 15;
  const h = {
    fajr: times.fajr + shift,
    sunrise: times.sunrise + shift,
    dhuhr: times.dhuhr + shift + 1 / 60, // Dhuhr begins just after the zenith
    asr: times.asr + shift,
    maghrib: times.sunset + shift,
    isha: (typeof meth.isha === 'number' ? times.isha : times.sunset + meth.isha.minutes / 60) + shift,
  };

  // high latitudes: if twilight never ends, fall back to the "one-seventh of the night" rule
  const night = 24 - (h.maghrib - h.sunrise);
  if (!Number.isFinite(h.fajr) || h.sunrise - h.fajr > night / 2) h.fajr = h.sunrise - night / 7;
  if (!Number.isFinite(h.isha) || h.isha - h.maghrib > night / 2) h.isha = h.maghrib + night / 7;

  // build Date objects in UTC from "local hours of that civil day"
  const base = Date.UTC(i.y, i.m - 1, i.d) - i.tz * 3600 * 1000;
  const at = (hours: number) => new Date(base + Math.round(hours * 60) * 60 * 1000);
  const nextFajr = h.fajr + 24;
  return {
    fajr: at(h.fajr),
    sunrise: at(h.sunrise),
    dhuhr: at(h.dhuhr),
    asr: at(h.asr),
    maghrib: at(h.maghrib),
    isha: at(h.isha),
    lastThird: at(nextFajr - (nextFajr - h.maghrib) / 3),
  };
}

/** UTC offset (hours) of an IANA time zone at a given instant. */
export function tzOffsetHours(timeZone: string, at = new Date()): number {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const p = Object.fromEntries(dtf.formatToParts(at).map((x) => [x.type, x.value]));
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return Math.round(((asUTC - at.getTime()) / 3600000) * 4) / 4;
  } catch {
    return -at.getTimezoneOffset() / 60;
  }
}

/** Civil date (y, m, d) "now" in a time zone. */
export function civilDate(timeZone: string | null, at = new Date()): { y: number; m: number; d: number } {
  if (!timeZone) return { y: at.getFullYear(), m: at.getMonth() + 1, d: at.getDate() };
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(at)
      .map((x) => [x.type, x.value])
  );
  return { y: +p.year, m: +p.month, d: +p.day };
}

const KAABA = { lat: 21.4225, lng: 39.8262 };

/** Qibla bearing in degrees from true north (0–360). */
export function qiblaBearing(lat: number, lng: number): number {
  const dLng = KAABA.lng - lng;
  const y = sin(dLng);
  const x = cos(lat) * tan(KAABA.lat) - sin(lat) * cos(dLng);
  return fix(arctan2(y, x), 360);
}

/** Great-circle distance to the Kaaba in km. */
export function distanceToKaaba(lat: number, lng: number): number {
  const R = 6371;
  const dLat = rad(KAABA.lat - lat);
  const dLng = rad(KAABA.lng - lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export interface City {
  id: string;
  name: { bn: string; ar: string; en: string };
  lat: number;
  lng: number;
  tz: string;
  method: MethodKey;
  asr: AsrKey;
}

export const CITIES: City[] = [
  { id: 'dhaka', name: { bn: 'ঢাকা', ar: 'دكا', en: 'Dhaka' }, lat: 23.8103, lng: 90.4125, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'chattogram', name: { bn: 'চট্টগ্রাম', ar: 'شيتاغونغ', en: 'Chattogram' }, lat: 22.3569, lng: 91.7832, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'sylhet', name: { bn: 'সিলেট', ar: 'سلهت', en: 'Sylhet' }, lat: 24.8949, lng: 91.8687, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'rajshahi', name: { bn: 'রাজশাহী', ar: 'راجشاهي', en: 'Rajshahi' }, lat: 24.3745, lng: 88.6042, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'khulna', name: { bn: 'খুলনা', ar: 'خولنا', en: 'Khulna' }, lat: 22.8456, lng: 89.5403, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'barishal', name: { bn: 'বরিশাল', ar: 'باريسال', en: 'Barishal' }, lat: 22.701, lng: 90.3535, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'rangpur', name: { bn: 'রংপুর', ar: 'رانغبور', en: 'Rangpur' }, lat: 25.7439, lng: 89.2752, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'mymensingh', name: { bn: 'ময়মনসিংহ', ar: 'ميمنسينغ', en: 'Mymensingh' }, lat: 24.7471, lng: 90.4203, tz: 'Asia/Dhaka', method: 'karachi', asr: 'hanafi' },
  { id: 'kolkata', name: { bn: 'কলকাতা', ar: 'كلكتا', en: 'Kolkata' }, lat: 22.5726, lng: 88.3639, tz: 'Asia/Kolkata', method: 'karachi', asr: 'hanafi' },
  { id: 'karachi', name: { bn: 'করাচি', ar: 'كراتشي', en: 'Karachi' }, lat: 24.8607, lng: 67.0011, tz: 'Asia/Karachi', method: 'karachi', asr: 'hanafi' },
  { id: 'makkah', name: { bn: 'মক্কা', ar: 'مكة المكرمة', en: 'Makkah' }, lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh', method: 'makkah', asr: 'standard' },
  { id: 'madinah', name: { bn: 'মদিনা', ar: 'المدينة المنورة', en: 'Madinah' }, lat: 24.4672, lng: 39.6112, tz: 'Asia/Riyadh', method: 'makkah', asr: 'standard' },
  { id: 'riyadh', name: { bn: 'রিয়াদ', ar: 'الرياض', en: 'Riyadh' }, lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh', method: 'makkah', asr: 'standard' },
  { id: 'dubai', name: { bn: 'দুবাই', ar: 'دبي', en: 'Dubai' }, lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai', method: 'mwl', asr: 'standard' },
  { id: 'doha', name: { bn: 'দোহা', ar: 'الدوحة', en: 'Doha' }, lat: 25.2854, lng: 51.531, tz: 'Asia/Qatar', method: 'makkah', asr: 'standard' },
  { id: 'kuwait', name: { bn: 'কুয়েত সিটি', ar: 'مدينة الكويت', en: 'Kuwait City' }, lat: 29.3759, lng: 47.9774, tz: 'Asia/Kuwait', method: 'mwl', asr: 'standard' },
  { id: 'cairo', name: { bn: 'কায়রো', ar: 'القاهرة', en: 'Cairo' }, lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo', method: 'egypt', asr: 'standard' },
  { id: 'istanbul', name: { bn: 'ইস্তাম্বুল', ar: 'إسطنبول', en: 'Istanbul' }, lat: 41.0082, lng: 28.9784, tz: 'Europe/Istanbul', method: 'mwl', asr: 'standard' },
  { id: 'kualalumpur', name: { bn: 'কুয়ালালামপুর', ar: 'كوالالمبور', en: 'Kuala Lumpur' }, lat: 3.139, lng: 101.6869, tz: 'Asia/Kuala_Lumpur', method: 'mwl', asr: 'standard' },
  { id: 'jakarta', name: { bn: 'জাকার্তা', ar: 'جاكرتا', en: 'Jakarta' }, lat: -6.2088, lng: 106.8456, tz: 'Asia/Jakarta', method: 'mwl', asr: 'standard' },
  { id: 'london', name: { bn: 'লন্ডন', ar: 'لندن', en: 'London' }, lat: 51.5072, lng: -0.1276, tz: 'Europe/London', method: 'mwl', asr: 'standard' },
  { id: 'newyork', name: { bn: 'নিউ ইয়র্ক', ar: 'نيويورك', en: 'New York' }, lat: 40.7128, lng: -74.006, tz: 'America/New_York', method: 'isna', asr: 'standard' },
  { id: 'toronto', name: { bn: 'টরন্টো', ar: 'تورونتو', en: 'Toronto' }, lat: 43.6532, lng: -79.3832, tz: 'America/Toronto', method: 'isna', asr: 'standard' },
  { id: 'sydney', name: { bn: 'সিডনি', ar: 'سيدني', en: 'Sydney' }, lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney', method: 'mwl', asr: 'standard' },
];
