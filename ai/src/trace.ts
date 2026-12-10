// أداة رؤية الـ RAG وهو شغال — خطوة بخطوة، من سطر الأوامر.
// التشغيل: npm run trace -- "الهيموجلوبين كام؟"  (من مجلد ai/)
// تطبع بالعربي: السؤال ← فحص الأمان ← الـ chunks المسترجعة مع الـ scores
// ← الـ prompt المختصر ← الإجابة النهائية + الـ citations.
// أداة تطوير فقط (للفهم والتأكد إن كل خطوة صح)، لا يستخدمها الباك إند.

import * as fs from 'node:fs';
import * as path from 'node:path';
import { createPipeline } from './answer';
import { buildChunks, collectPii } from './chunks';
import { NOT_RECORDED_TEXT } from './citations';
import { loadConfig } from './config';
import { buildPrompt } from './prompts';
import { retrieve, TfIdfEmbedder } from './retrieval';
import { checkQuestion, REFUSAL_TEXT } from './safety';

const PROMPT_PREVIEW_CHARS = 500;

function line(char = '=', length = 60): void {
  // eslint-disable-next-line no-console
  console.log(char.repeat(length));
}

function step(title: string): void {
  line('-');
  // eslint-disable-next-line no-console
  console.log(title);
  line('-');
}

async function main(): Promise<void> {
  const question = process.argv.slice(2).join(' ').trim();
  if (!question) {
    // eslint-disable-next-line no-console
    console.log('الاستخدام: npm run trace -- "سؤالك هنا"');
    // eslint-disable-next-line no-console
    console.log('مثال: npm run trace -- "الهيموجلوبين كام؟"');
    process.exit(1);
  }

  const record = JSON.parse(
    fs.readFileSync(
      path.join(__dirname, '..', '..', 'backend', 'src', 'data.json'),
      'utf-8',
    ),
  ) as Record<string, unknown>;
  const config = loadConfig();

  line();
  // eslint-disable-next-line no-console
  console.log('🔍 تتبّع سؤال في الـ RAG — Marjea');
  line();

  // الخطوة 1 — السؤال
  step('1) السؤال');
  // eslint-disable-next-line no-console
  console.log(`"${question}"`);

  // الخطوة 2 — فحص الأمان (نفس الدالة اللي الـ pipeline بيستخدمها)
  step('2) فحص الأمان (safety.ts)');
  const safety = checkQuestion(question);
  if (!safety.ok) {
    // eslint-disable-next-line no-console
    console.log(`❌ مرفوض — السبب: ${safety.reason}`);
    // eslint-disable-next-line no-console
    console.log(`الرد الثابت: ${REFUSAL_TEXT}`);
    // eslint-disable-next-line no-console
    console.log('(الـ pipeline بيقف هنا: لا استرجاع ولا مكالمة provider)');
    return;
  }
  // eslint-disable-next-line no-console
  console.log('✅ آمن — نكمّل للاسترجاع');

  // الخطوة 3 — بناء الـ chunks والاسترجاع (نفس الدوال اللي الـ pipeline بيستخدمها)
  const chunks = buildChunks(record);
  const embedder = new TfIdfEmbedder(chunks);
  const retrieved = retrieve(question, chunks, embedder, config.topK);

  step(`3) الاسترجاع (retrieval.ts) — السجل اتقسم لـ ${chunks.length} chunk، وأحسن top-${config.topK}:`);
  if (retrieved.length === 0) {
    // eslint-disable-next-line no-console
    console.log('⚠️ مفيش أي chunk مسترجع — كل الـ scores = 0');
    // eslint-disable-next-line no-console
    console.log('ليه؟ السؤال مفيهوش أي كلمة مشتركة مع أي chunk في السجل،');
    // eslint-disable-next-line no-console
    console.log('فالـ TF-IDF vector بتاع السؤال كله أصفار، وretrieve() بيرجع []');
    // eslint-disable-next-line no-console
    console.log(`الإجابة: ${NOT_RECORDED_TEXT}`);
    return;
  }
  retrieved.forEach((r, i) => {
    // eslint-disable-next-line no-console
    console.log(`\n  [${i + 1}] score = ${r.score.toFixed(4)} | ${r.chunk.id} | النوع: ${r.chunk.kind}`);
    // eslint-disable-next-line no-console
    console.log(`      النص: ${r.chunk.text}`);
    // eslint-disable-next-line no-console
    console.log(`      المصدر: ${r.chunk.source} — ${r.chunk.date}`);
  });

  // الخطوة 4 — الـ prompt اللي اتبنى (مختصر)
  const piiValues = collectPii(record);
  const prompt = buildPrompt(question, retrieved, piiValues);
  step(`4) الـ prompt اللي اتبنى (prompts.ts) — أول ${PROMPT_PREVIEW_CHARS} حرف من ${prompt.length}:`);
  // eslint-disable-next-line no-console
  console.log(prompt.slice(0, PROMPT_PREVIEW_CHARS));
  if (prompt.length > PROMPT_PREVIEW_CHARS) {
    // eslint-disable-next-line no-console
    console.log(`... (مخفي ${prompt.length - PROMPT_PREVIEW_CHARS} حرف)`);
  }

  // الخطوة 5 — الإجابة النهائية من الـ pipeline الكامل
  const askQuestion = createPipeline(record);
  const answer = await askQuestion(question);
  step('5) الإجابة النهائية (answer.ts — بعد فحص الـ citations)');
  // eslint-disable-next-line no-console
  console.log(`النوع (kind): ${answer.kind}`);
  // eslint-disable-next-line no-console
  console.log(`مرفوض؟ ${answer.refused ? 'نعم' : 'لا'}`);
  if (answer.action) {
    // eslint-disable-next-line no-console
    console.log(`الفعل المقترح (action): ${answer.action}`);
  }
  // eslint-disable-next-line no-console
  console.log(`النص: ${answer.text}`);
  if (answer.citations.length > 0) {
    // eslint-disable-next-line no-console
    console.log('الـ citations:');
    for (const c of answer.citations) {
      // eslint-disable-next-line no-console
      console.log(`  - ${c.label} — ${c.date}`);
    }
  }
  line();
}

if (require.main === module) {
  main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });
}
