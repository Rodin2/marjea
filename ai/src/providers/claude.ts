// TODO (الخطوة 4): تنفيذ Claude الحقيقي هنا.
// الواجهة جاهزة: class ClaudeProvider implements LlmProvider { generate(prompt) }.
// المطلوب حينها: قراءة المفتاح من env (AI_API_KEY) فقط — لا مفتاح في الكود —
// وإرسال الـ prompt كما هو مبني في prompts.ts، مع timeout من config.
// لحينها الـ factory في index.ts يرجع للـ stub مع تحذير في الـ log.

import type { LlmProvider } from './types';

export class ClaudeProvider implements LlmProvider {
  readonly name = 'claude';

  async generate(_prompt: string): Promise<string> {
    throw new Error(
      'Claude provider is not wired yet (step 4). Set AI_PROVIDER=claude with a valid API key to enable it.',
    );
  }
}
