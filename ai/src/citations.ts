// فحص الـ citations: كل جملة في الإجابة لازم يكون لها دليل في الـ chunks المسترجعة.
// الجملة اللي مالهاش دليل (لا رقم مشترك ولا كلمة مميزة مشتركة مع أي chunk) تتحذف،
// ولو اتحذفت كل الجمل، الإجابة تتبدل بـ "مش متسجل" بدل اختراع إجابة (FR-6.3).

import { tokenize } from './retrieval';
import type { Citation, RetrievedChunk } from './types';

export const NOT_RECORDED_TEXT =
  'المعلومة دي مش متسجلة في ملفك، فمش هقدر أجاوب عليها من السجل. ' +
  'جرّبي تسألي عن نتيجة تحليل، أو دوا، أو الزيارة الجاية.';

/** درجة الدليل: عدد الأرقام المشتركة ×2 + عدد الكلمات المميزة المشتركة. */
function evidenceScore(sentence: string, chunkText: string): number {
  const numbers = sentence.match(/\d+(?:\.\d+)?/g) ?? [];
  const numScore = numbers.filter((n) => chunkText.includes(n)).length * 2;
  const chunkTokens = new Set(tokenize(chunkText));
  const wordScore = tokenize(sentence).filter((w) => w.length > 2 && chunkTokens.has(w)).length;
  return numScore + wordScore;
}

/** أحسن chunk داعم للجملة، أو undefined لو مفيش أي دليل. */
function bestEvidence(sentence: string, retrieved: RetrievedChunk[]): RetrievedChunk | undefined {
  let best: RetrievedChunk | undefined;
  let bestScore = 0;
  for (const r of retrieved) {
    const score = evidenceScore(sentence, r.chunk.text);
    if (score > bestScore) {
      bestScore = score;
      best = r;
    }
  }
  return best;
}

export function validateCitations(
  answerText: string,
  retrieved: RetrievedChunk[],
): { text: string; citations: Citation[] } {
  const sentences = answerText
    .split(/(?<=[.!؟])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const used = new Map<string, Citation>();
  const kept: string[] = [];
  for (const sentence of sentences) {
    const hit = bestEvidence(sentence, retrieved);
    if (!hit) continue; // جملة من غير دليل → تتحذف
    kept.push(sentence);
    used.set(hit.chunk.docId, { date: hit.chunk.date, label: hit.chunk.source });
  }

  if (kept.length === 0) return { text: NOT_RECORDED_TEXT, citations: [] };
  return { text: kept.join(' '), citations: [...used.values()] };
}
