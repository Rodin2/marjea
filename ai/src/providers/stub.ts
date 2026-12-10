// التنفيذ الافتراضي أوفلاين: يولّد إجابة من قسم "المصادر" في الـ prompt فقط.
// لا LLM ولا API key — نفس سلوك الـ stub القديم (backend/src/ai-legacy-stub.ts):
// إجابة من الداتا + citations، أو "مش متسجل" لو مفيش مصادر.

import type { LlmProvider } from './types';

export class StubProvider implements LlmProvider {
  readonly name = 'stub';

  async generate(prompt: string): Promise<string> {
    const match = prompt.match(/## المصادر\n([\s\S]*?)\n\n## السؤال/);
    const lines = (match?.[1] ?? '')
      .split('\n')
      .map((line) =>
        line
          .replace(/^-\s*/, '')
          // المصدر يروح للـ citations، مش لنص الإجابة — greedy لآخر قوس في السطر
          // (اسم المصدر نفسه قد يحتوي قوسين، مثل "صورة دم كاملة (CBC)")
          .replace(/\s*\(المصدر:.*\)\s*$/, '')
          .trim(),
      )
      .filter(Boolean);
    if (lines.length === 0) return 'المعلومة دي مش متسجلة في ملفك.';
    return lines.join(' ');
  }
}
