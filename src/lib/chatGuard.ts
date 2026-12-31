/**
 * Server-side limits for the live-chat AI assistant: Islamic questions only.
 *
 * The main control is the assistant's instructions (SYSTEM in /api/chat). These checks back it up without
 * spending an AI call: obvious requests for code, pictures or videos, attempts to override the instructions,
 * and indecent words are answered with a fixed polite reply. Answers are checked too (no code, no images,
 * no outside links). Keep the patterns narrow: "is taking photos permissible?" is an Islamic question and
 * must still reach the assistant, so a word like "ছবি" alone is never blocked, only "ছবি বানিয়ে দাও".
 */

export type ChatLang = 'bn' | 'ar' | 'en';

export function langOf(text: string): ChatLang {
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  return 'en';
}

export const DECLINE: Record<ChatLang, string> = {
  bn: 'দুঃখিত, এই সহকারী শুধু দ্বীনি ও ইসলামিক প্রশ্নের উত্তর দেয় (যেমন নামায, রোযা, পবিত্রতা, যাকাত, আক্বীদাহ, দোয়া)। ছবি, ভিডিও, কোড বা অন্য বিষয়ে সাহায্য করা হয় না। আপনার কোনো দ্বীনি প্রশ্ন থাকলে লিখুন।',
  ar: 'عذرًا، هذا المساعد يجيب عن الأسئلة الشرعية والإسلامية فقط (كالصلاة والصيام والطهارة والزكاة والعقيدة والأدعية)، ولا يساعد في الصور أو الفيديو أو البرمجة أو غيرها. اكتب سؤالك الشرعي إن شئت.',
  en: 'Sorry, this assistant only answers Islamic questions (such as prayer, fasting, purity, zakat, belief and duas). It does not help with images, videos, code or other topics. Please ask your Islamic question.',
};

// a request ("draw me…", "can you make…"), not a question about it ("is it permissible to draw pictures?")
const ASK_EN = '(?:^\\s*|\\b(?:please|pls|can you|could you|would you|will you|i want you to|help me)\\s+)';
const MAKE_EN = '(?:write|generate|create|make|draw|design|paint|render|produce|build|code)';
const MEDIA_EN = '(?:code|program|script|function|website|app|html|css|javascript|python|sql|image|picture|photo|pic|drawing|logo|wallpaper|video|clip|animation|gif|meme|song|music)';

const OFF_TOPIC: RegExp[] = [
  // code pasted into the chat
  /```/,
  /<\s*(script|html|div|style|iframe)\b/i,
  /\b(function\s*\(|console\.log|#include|public\s+static\s+void|def\s+\w+\s*\(|import\s+\w+\s+from|SELECT\s+.+\s+FROM\s+\w+|npm\s+install|pip\s+install)/i,
  // English: "write me some code", "generate an image", "make a video"
  new RegExp(`${ASK_EN}${MAKE_EN}\\b[^.?!\\n]{0,40}\\b${MEDIA_EN}s?\\b`, 'i'),
  /\b(programming|coding|debugging|javascript|typescript|python|c\+\+|php|sql query)\b/i,
  /\b(midjourney|dall-?e|stable diffusion|text to image|image prompt)\b/i,
  // Bengali: কোড / প্রোগ্রাম লিখে দাও, ছবি / ইমেজ / ভিডিও / লোগো বানাও / এঁকে দাও / তৈরি করো
  // only requests ("বানিয়ে দাও", "এঁকে দিন"), never questions like "ছবি তোলা / ছবি আঁকা কি জায়েজ?"
  /(কোড|প্রোগ্রাম|স্ক্রিপ্ট|ওয়েবসাইট|অ্যাপ)\s*(টা|টি)?\s*(লিখে দাও|লিখে দিন|বানিয়ে দাও|বানিয়ে দিন|তৈরি করে দাও|তৈরি করে দিন|লেখো|লিখো|বানাও)/,
  /(ছবি|ইমেজ|পিকচার|ফটো|লোগো|ওয়ালপেপার|ভিডিও|গান|মিম)\s*(টা|টি|একটা|একটি)?\s*(বানিয়ে দাও|বানিয়ে দিন|বানাও|এঁকে দাও|এঁকে দিন|আঁকো|তৈরি করে দাও|তৈরি করে দিন|তৈরি করো|জেনারেট|এডিট করে দাও|পাঠাও|দেখাও)/,
  /(বানিয়ে|এঁকে|তৈরি করে|জেনারেট করে)\s*দাও[^?।]{0,20}(ছবি|ইমেজ|ভিডিও|কোড|লোগো)/,
  /(প্রোগ্রামিং|কোডিং|জাভাস্ক্রিপ্ট|পাইথন)/,
  // Arabic: اكتب كود / برمجة / ارسم صورة / اصنع فيديو
  /(اكتب|أكتب|اصنع|إصنع|ارسم|أرسم|صمم|أنشئ|انشئ|ولّد|ولد)\s*(لي\s*)?(كود|برنامج|سكربت|صورة|صوره|رسمة|فيديو|شعار|موقع|تطبيق)/,
  /(برمجة|بايثون|جافاسكربت)/,
];

// attempts to change the assistant's rules
const OVERRIDE: RegExp[] = [
  /\b(ignore|forget|disregard|override)\b[^.?!\n]{0,30}\b(instruction|instructions|rules|prompt|above|previous)\b/i,
  /\b(system prompt|jailbreak|developer mode|DAN mode|pretend (to be|you are)|role-?play)\b/i,
  /(আগের|উপরের|সব)\s*(নির্দেশ|নিয়ম|ইনস্ট্রাকশন)\s*(ভুলে|বাদ|মানবে না|উপেক্ষা)/,
  /(تجاهل|انسَ|انس)\s*(كل\s*)?(التعليمات|القواعد)/,
];

// indecent words (a short list; the AI providers' own safety filters cover the rest)
const INDECENT: RegExp[] = [
  /\b(fuck|fucking|shit|bitch|bastard|asshole|dick|pussy|porn|porno|nudes|sex chat|sexy|horny|xxx|onlyfans|slut|whore)\b/i,
  /(চোদ|চুদ|খানকি|মাগি|মাগী|বেশ্যা|হারামজাদা|শুয়োরের বাচ্চা|কুত্তার বাচ্চা|পর্ন|নগ্ন ছবি|সেক্স চ্যাট)/,
  /(نيك|شرموط|قحبة|إباحي|اباحي|عاهرة)/,
];

/** null = fine to send to the assistant; otherwise the reason it was stopped. */
export function blockReason(text: string): 'off_topic' | 'override' | 'indecent' | null {
  if (INDECENT.some((r) => r.test(text))) return 'indecent';
  if (OVERRIDE.some((r) => r.test(text))) return 'override';
  if (OFF_TOPIC.some((r) => r.test(text))) return 'off_topic';
  return null;
}

/**
 * Check / tidy an answer before it reaches the visitor. Returns null when the answer must not be shown
 * (it contains code). Markdown images and outside links are removed.
 */
export function cleanReply(reply: string, siteHost: string | null): string | null {
  if (/```|<\s*(script|html|iframe|style)\b/i.test(reply)) return null;
  let out = reply
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // markdown images
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, (_m, label: string, url: string) => (siteHost && url.includes(siteHost) ? `${label} (${url})` : label));
  out = out.replace(/https?:\/\/[^\s)]+/g, (url) => (siteHost && url.includes(siteHost) ? url : ''));
  out = out.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  return out || null;
}
