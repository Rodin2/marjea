// الاسترجاع (retrieval) — واجهة Embedder + تنفيذ افتراضي أوفلاين (TF-IDF).
// التصميم مقصود: باقي الكود يتعامل مع Embedder فقط، فاستبداله لاحقاً
// بـ embedding model حقيقي (مثلاً multilingual-e5) لا يغير أي ملف آخر.
// لا مكتبات خارجية هنا إطلاقاً.

import type { Chunk, RetrievedChunk } from './types';

/** أي نموذج تضمين — حقيقي أو تجريبي — يلتزم بهذه الواجهة فقط. */
export interface Embedder {
  readonly dim: number;
  embed(text: string): number[];
}

/** تطبيع عربي خفيف للمطابقة: أ/إ/آ ← ا، ة ← ه، ى ← ي، وإزالة التشكيل. */
export function tokenize(text: string): string[] {
  const normalized = text
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .toLowerCase();
  return normalized.match(/[\u0600-\u06FFa-z0-9]+/gu) ?? [];
}

/**
 * تنفيذ TF-IDF أوفلاين: يبني مفرداته من الـ chunks نفسها، ويحوّل أي نص
 * إلى vector موزون بـ tf-idf ومطبّع (L2). كافٍ للنموذج الأولي وللداتا الاصطناعية،
 * ويتبدل لاحقاً بـ embedder حقيقي من غير تغيير retrieve() أو answer.ts.
 */
export class TfIdfEmbedder implements Embedder {
  readonly dim: number;
  private vocab = new Map<string, number>();
  private idf: number[] = [];

  constructor(chunks: Chunk[]) {
    const docFreq = new Map<string, number>();
    for (const chunk of chunks) {
      for (const token of new Set(tokenize(chunk.text))) {
        docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
      }
    }
    let i = 0;
    for (const token of docFreq.keys()) this.vocab.set(token, i++);
    const n = Math.max(chunks.length, 1);
    this.idf = [...docFreq.values()].map((df) => Math.log((n + 1) / (df + 1)) + 1);
    this.dim = this.vocab.size;
  }

  embed(text: string): number[] {
    const vec = new Array<number>(this.dim).fill(0);
    const tokens = tokenize(text);
    if (tokens.length === 0) return vec;
    const counts = new Map<string, number>();
    for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
    for (const [token, count] of counts) {
      const idx = this.vocab.get(token);
      if (idx === undefined) continue; // كلمة مش في مفردات السجل → تتجاهل
      vec[idx] = (count / tokens.length) * this.idf[idx];
    }
    const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0));
    return norm > 0 ? vec.map((v) => v / norm) : vec;
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) dot += a[i] * b[i];
  return dot; // المتجهات مطبّعة، فالـ dot product هو الـ cosine
}

/** يرجع أحسن top-k chunks للسؤال، مرتبة حسب الـ score. لو مفيش أي تطابق (score = 0) يرجع []. */
export function retrieve(
  query: string,
  chunks: Chunk[],
  embedder: Embedder,
  topK: number,
): RetrievedChunk[] {
  const q = embedder.embed(query);
  if (q.every((v) => v === 0)) return [];
  return chunks
    .map((chunk) => ({ chunk, score: cosineSimilarity(q, embedder.embed(chunk.text)) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(topK, 1));
}
