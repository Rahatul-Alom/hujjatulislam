/** AI assistant settings shared by the admin screen and the server (no secrets here). */

export type AiProvider = 'claude' | 'openai' | 'gemini';
export const AI_PROVIDERS: AiProvider[] = ['claude', 'openai', 'gemini'];
export const AI_SETTING_KEY = 'ai_assistant';

export interface AiAssistantSetting {
  enabled: boolean;
  /** 'auto' = the first provider that has a key, in the order claude → openai → gemini */
  provider: 'auto' | AiProvider;
  models: Record<AiProvider, string>;
}

export const DEFAULT_AI_MODELS: Record<AiProvider, string> = {
  claude: 'claude-sonnet-5-6',
  openai: 'gpt-4.1-mini',
  gemini: 'gemini-3.5-flash-lite',
};

/** Models the providers have retired: a saved one is replaced by the current default. */
const RETIRED = /^(gemini-1\.|gemini-2\.0-|gemini-2\.5-flash$)/;

export function normalizeAiSetting(raw: unknown): AiAssistantSetting {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const models = { ...DEFAULT_AI_MODELS };
  for (const p of AI_PROVIDERS) {
    const m = r.models?.[p];
    if (typeof m === 'string' && /^[\w.:\-/]{2,80}$/.test(m.trim()) && !RETIRED.test(m.trim())) models[p] = m.trim();
  }
  return {
    enabled: r.enabled !== false,
    provider: AI_PROVIDERS.includes(r.provider) ? r.provider : 'auto',
    models,
  };
}
