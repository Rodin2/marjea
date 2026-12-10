// الـ pipeline الكامل — الدالة اللي الباك إند بيناديها.
// خطوات السؤال:
//   1) فحص أمان (تشخيص/علاج/جرعة → رفض ثابت قبل أي شيء)
//   2) استرجاع أحسن top-k chunks من السجل
//   3) مفيش مصدر صالح → "مش متسجل"
//   4) بناء الـ prompt (context قصير من غير PII) → الـ provider
//   5) فحص الـ citations → إجابة نهائية مع مصادرها

import { validateCitations, NOT_RECORDED_TEXT } from './citations';
import { buildChunks, collectPii } from './chunks';
import { loadConfig, type AiConfig } from './config';
import { createProvider, type LlmProvider } from './providers';
import { buildPrompt } from './prompts';
import { retrieve, TfIdfEmbedder } from './retrieval';
import { checkQuestion, REFUSAL_TEXT } from './safety';
import type { ChatAction, ChatAnswer } from './types';

export interface PipelineDeps {
  config?: AiConfig;
  provider?: LlmProvider;
}

export type AskQuestion = (question: string) => Promise<ChatAnswer>;

// كلمات تحدد الفعل المقترح تحت الإجابة (ينفذه الفرونت إند — نفس منطق chatActions.ts)
const ACTION_RULES: { action: ChatAction; pattern: RegExp }[] = [
  { action: 'lab', pattern: /تحليل|معمل|هيموجلوبين|فيتامين|نتيجة|cbc|lab|hemoglobin|vitamin/i },
  { action: 'visit', pattern: /زيارة|ملخص|تجهيز|موعد|visit|summary|prepare/i },
  { action: 'doctor-question', pattern: /اسأل|سؤال|للدكتور|دكتور|ask|doctor|question/i },
];

function detectAction(question: string): ChatAction | undefined {
  return ACTION_RULES.find((r) => r.pattern.test(question))?.action;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_resolve, reject) =>
      setTimeout(() => reject(new Error(`AI provider timed out after ${ms}ms`)), ms),
    ),
  ]);
}

export function createPipeline(record: Record<string, unknown>, deps: PipelineDeps = {}): AskQuestion {
  const config = deps.config ?? loadConfig();
  const provider = deps.provider ?? createProvider(config);
  const chunks = buildChunks(record);
  const embedder = new TfIdfEmbedder(chunks);
  const piiValues = collectPii(record);

  return async (rawQuestion: string): Promise<ChatAnswer> => {
    const question = rawQuestion.trim();

    // 1) الأمان أولاً — قبل أي إجابة أو أي مكالمة provider
    const safety = checkQuestion(question);
    if (!safety.ok) {
      return { text: REFUSAL_TEXT, citations: [], refused: true, kind: 'refusal' };
    }

    // 2) الاسترجاع
    const retrieved = retrieve(question, chunks, embedder, config.topK);

    // 3) مفيش مصدر صالح → "مش متسجل" بدل اختراع إجابة
    if (retrieved.length === 0) {
      return { text: NOT_RECORDED_TEXT, citations: [], refused: false, kind: 'not-recorded' };
    }

    // 4) بناء الـ prompt (من غير PII) → الـ provider
    const prompt = buildPrompt(question, retrieved, piiValues);
    let raw: string;
    try {
      raw = await withTimeout(provider.generate(prompt), config.timeoutMs);
    } catch {
      // عطل مؤقت في الـ provider — لا نخترع إجابة ولا نكشف تفاصيل تقنية للمريض
      return {
        text: 'المساعد مش متاح دلوقتي مؤقتاً، جرّبي تاني بعد شوية.',
        citations: [],
        refused: false,
        kind: 'not-recorded',
      };
    }

    // 5) فحص الـ citations
    const { text, citations } = validateCitations(raw, retrieved);
    if (citations.length === 0) {
      return { text: NOT_RECORDED_TEXT, citations: [], refused: false, kind: 'not-recorded' };
    }
    return { text, citations, refused: false, kind: 'answer', action: detectAction(question) };
  };
}
