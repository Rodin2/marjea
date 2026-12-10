// التقييم (evaluation) — يقارن استخراج الـ OCR بالـ ground truth ويطلع field accuracy.
// ده رد مباشر على ملاحظة المعيد: الـ OCR في البرزنتيشن "Not yet validated: no accuracy results yet".
// التشغيل: npm run eval  (من مجلد ai/) — يطبع جدولاً لكل مستند + الدقة الكلية.
// الـ ground truth اصطناعي بالكامل: القيم الحقيقية معروفة مسبقاً لأننا كتبنا المستندات.

import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { extractFacts, StubOcrEngine } from './ocr';

interface GroundTruthFact {
  field: string;
  value: number;
  unit: string;
}
interface GroundTruthDoc {
  id: string;
  title: string;
  text: string;
  facts: GroundTruthFact[];
}
interface GroundTruthFile {
  docs: GroundTruthDoc[];
}

export interface PerDocEval {
  id: string;
  title: string;
  expected: number;
  correct: number;
  missing: string[];
  wrong: string[];
}
export interface EvalResult {
  total: number;
  correct: number;
  accuracy: number;
  perDoc: PerDocEval[];
}

function sameUnit(a: string, b: string): boolean {
  return a.trim() === b.trim();
}

export async function runEval(groundTruthPath: string): Promise<EvalResult> {
  const gt = JSON.parse(fs.readFileSync(groundTruthPath, 'utf-8')) as GroundTruthFile;
  const engine = new StubOcrEngine();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'marjea-eval-'));

  const perDoc: PerDocEval[] = [];
  let total = 0;
  let correct = 0;
  try {
    for (const doc of gt.docs) {
      const filePath = path.join(tmpDir, `${doc.id}.txt`);
      fs.writeFileSync(filePath, doc.text, 'utf-8');
      const ocr = await engine.readDocument(filePath);
      const extracted = extractFacts(ocr.text);

      const missing: string[] = [];
      const wrong: string[] = [];
      let docCorrect = 0;
      for (const expected of doc.facts) {
        total += 1;
        const got = extracted.find((f) => f.field === expected.field);
        if (!got) {
          missing.push(`${expected.field} (expected ${expected.value})`);
        } else if (
          Math.abs(got.value - expected.value) <= 0.01 &&
          sameUnit(got.unit, expected.unit)
        ) {
          docCorrect += 1;
          correct += 1;
        } else {
          wrong.push(`${expected.field}: got ${got.value} ${got.unit}, expected ${expected.value} ${expected.unit}`);
        }
      }
      perDoc.push({ id: doc.id, title: doc.title, expected: doc.facts.length, correct: docCorrect, missing, wrong });
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  return { total, correct, accuracy: total > 0 ? correct / total : 0, perDoc };
}

async function main(): Promise<void> {
  const gtPath = path.join(__dirname, '..', 'eval', 'ground-truth.json');
  const result = await runEval(gtPath);
  // eslint-disable-next-line no-console
  console.log('Marjea OCR evaluation (synthetic ground truth)');
  // eslint-disable-next-line no-console
  console.log('------------------------------------------------');
  for (const d of result.perDoc) {
    // eslint-disable-next-line no-console
    console.log(`${d.id} — ${d.title}: ${d.correct}/${d.expected} fields correct`);
    for (const m of d.missing) console.log(`   missing: ${m}`);
    for (const w of d.wrong) console.log(`   wrong: ${w}`);
  }
  // eslint-disable-next-line no-console
  console.log('------------------------------------------------');
  // eslint-disable-next-line no-console
  console.log(
    `Field accuracy: ${result.correct}/${result.total} = ${(result.accuracy * 100).toFixed(1)}%`,
  );
}

if (require.main === module) {
  main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });
}
