/** Live chat settings (site_settings key "live_chat"), edited in Admin → Settings. */
export const LIVE_CHAT_SETTING_KEY = 'live_chat';

export interface LiveChatSetting {
  /** WhatsApp number with country code, e.g. +8801XXXXXXXXX */
  whatsapp: string;
  /** Telegram username (@albayan) or phone number with country code */
  telegram: string;
  /** greeting sent with the first WhatsApp message (optional) */
  greeting: string;
  /** show the AI assistant option (it still needs ANTHROPIC_API_KEY on the server) */
  ai_enabled: boolean;
  /** show the floating chat button at all */
  enabled: boolean;
}

export const DEFAULT_LIVE_CHAT: LiveChatSetting = { whatsapp: '', telegram: '', greeting: '', ai_enabled: true, enabled: true };

export function normalizeLiveChat(v: unknown): LiveChatSetting {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const str = (x: unknown) => (typeof x === 'string' ? x.trim().slice(0, 200) : '');
  return {
    whatsapp: str(o.whatsapp),
    telegram: str(o.telegram),
    greeting: str(o.greeting),
    ai_enabled: o.ai_enabled !== false,
    enabled: o.enabled !== false,
  };
}

const digits = (s: string) => s.replace(/\D/g, '');

/** https://wa.me/<digits> — null when the number is missing or too short */
export function whatsappLink(number: string, text = ''): string | null {
  const d = digits(number);
  if (d.length < 8) return null;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** @username / t.me/username → https://t.me/username; a phone number → https://t.me/+<digits> */
export function telegramLink(value: string): string | null {
  const v = value.trim().replace(/^https?:\/\/(www\.)?(t|telegram)\.me\//i, '').replace(/^@/, '');
  if (!v) return null;
  if (/^\+?[\d\s()-]{8,}$/.test(v)) return `https://t.me/+${digits(v)}`;
  if (/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(v)) return `https://t.me/${v}`;
  return null;
}
