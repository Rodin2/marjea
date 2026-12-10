// الإعدادات من متغيرات البيئة فقط — لا مفاتيح ولا أسرار في الكود أبداً.
// لو provider حقيقي (gemini/claude) اتطلب من غير key، الـ factory بيرجع للـ stub مع تحذير.

export type AiProviderName = 'stub' | 'gemini' | 'claude';

export interface AiConfig {
  provider: AiProviderName;
  model: string;
  topK: number;
  timeoutMs: number;
  maxCallsPerHour: number;
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  const n = raw === undefined ? Number.NaN : Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AiConfig {
  const providerRaw = (env.AI_PROVIDER ?? 'stub').trim().toLowerCase();
  const provider: AiProviderName =
    providerRaw === 'gemini' || providerRaw === 'claude' ? providerRaw : 'stub';
  return {
    provider,
    model: env.AI_MODEL ?? (provider === 'stub' ? 'rule-based-stub' : provider),
    topK: envInt('AI_TOP_K', 3),
    timeoutMs: envInt('AI_TIMEOUT_MS', 15000),
    maxCallsPerHour: envInt('AI_MAX_CALLS_PER_HOUR', 60),
  };
}
