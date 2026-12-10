// اختيار الـ provider من الـ config.
// لو provider حقيقي اتطلب ولسه مش مهيأ (مفيش key / التنفيذ TODO)، يرجع للـ stub
// مع تحذير واضح في الـ log — النظام يفضل شغال أوفلاين بدل ما يقع.

import type { AiConfig } from '../config';
import { ClaudeProvider } from './claude';
import { GeminiProvider } from './gemini';
import { StubProvider } from './stub';
import type { LlmProvider } from './types';

export { ClaudeProvider, GeminiProvider, StubProvider };
export type { LlmProvider };

export function createProvider(config: AiConfig): LlmProvider {
  if (config.provider === 'gemini' || config.provider === 'claude') {
    // التنفيذ الحقيقي لسه TODO (الخطوة 4) — لا نرمي خطأ، نرجع للـ stub.
    // eslint-disable-next-line no-console
    console.warn(
      `[marjea-ai] provider "${config.provider}" is not wired yet (step 4) — falling back to offline stub. No API key is used.`,
    );
    return new StubProvider();
  }
  return new StubProvider();
}
