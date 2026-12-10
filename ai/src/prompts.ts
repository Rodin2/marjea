// بناء الـ prompt — تعليمات النظام + الـ context القصير من الـ chunks المسترجعة.
// القواعد (من الكتاب FR-6.x):
//   - أجب من المصادر فقط، وقل "مش متسجل" لو مفيش مصدر.
//   - لا تشخيص ولا علاج ولا تغيير جرعات.
//   - اذكر المصدر مع كل جملة.
//   - الـ context من غير أي PII (يتنقى بـ scrubPii قبل البناء).

import { scrubPii } from './safety';
import type { RetrievedChunk } from './types';

export const SYSTEM_PROMPT = [
  'أنت "مساعد مرجع"، مساعد صحي داخل سجل المريض الشخصي.',
  'قواعد ملزمة:',
  '1) أجب من المصادر المذكورة تحت فقط، ولا تضف أي معلومة من خارجها.',
  '2) لو السؤال مالوش إجابة في المصادر، قل "المعلومة دي مش متسجلة في ملفك" ولا تخمن.',
  '3) لا تشخّص ولا توصي بعلاج ولا تغيّر جرعة أبداً — ولو اتطلب منك ده، ارفض بجملة ثابتة.',
  '4) اذكر المصدر (الاسم والتاريخ) مع كل جملة تجاوب بيها.',
  '5) جاوب باللغة اللي اتسألت بيها (عربي أو إنجليزي)، وبأسلوب بسيط ومختصر.',
].join('\n');

/** الـ context القصير: سطر لكل chunk مسترجع، منقى من الـ PII. */
export function buildContext(retrieved: RetrievedChunk[], piiValues: string[] = []): string {
  return retrieved
    .map(
      ({ chunk }) =>
        `- ${scrubPii(chunk.text, piiValues)} (المصدر: ${chunk.source}، ${chunk.date})`,
    )
    .join('\n');
}

export function buildPrompt(
  question: string,
  retrieved: RetrievedChunk[],
  piiValues: string[] = [],
): string {
  return [
    SYSTEM_PROMPT,
    '',
    '## المصادر',
    buildContext(retrieved, piiValues),
    '',
    '## السؤال',
    scrubPii(question, piiValues),
    '',
    '## الإجابة (اذكر المصدر مع كل جملة):',
  ].join('\n');
}
