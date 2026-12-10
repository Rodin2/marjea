// واجهة محرك الـ OCR + استخراج الحقائق المقترحة (FR-4.7 / FR-4.8).
// التنفيذ الحقيقي (Tesseract / TrOCR / PaddleOCR) هيتركب هنا لاحقاً (الخطوة 3)
// من غير تغيير أي ملف آخر: كل الكود يتعامل مع OcrEngine و extractFacts فقط.
// الحقائق هنا "مقترحة" دائماً — لا تتحول لـ health entry إلا بعد تأكيد المريض.

import * as fs from 'node:fs';
import type { ExtractedFact } from './types';

export interface OcrResult {
  text: string;
  pages: number;
  confidence: number; // 0..1 — ثقة القراءة الكلية
}

export interface OcrEngine {
  readonly name: string;
  readDocument(filePath: string): Promise<OcrResult>;
}

/** تنفيذ تجريبي أوفلاين: يقرأ ملف نصي اصطناعي ويرجعه كما لو أن الـ OCR قرأه. */
export class StubOcrEngine implements OcrEngine {
  readonly name = 'stub-ocr';

  async readDocument(filePath: string): Promise<OcrResult> {
    const text = await fs.promises.readFile(filePath, 'utf-8');
    return { text, pages: 1, confidence: 0.99 };
  }
}

// حقول التحاليل المعروفة: أسماؤها (عربي/إنجليزي) + وحداتها المقبولة
const LAB_FIELDS: {
  field: string;
  label: string;
  names: string;
  units: string;
}[] = [
  { field: 'hemoglobin', label: 'الهيموجلوبين', names: 'الهيموجلوبين|Hemoglobin|\\bHb\\b', units: 'جم/دل|g/dL' },
  { field: 'rbc', label: 'كرات الدم الحمراء', names: 'كرات الدم الحمراء|\\bRBC\\b', units: 'مليون/مم3|million/mm3' },
  { field: 'hematocrit', label: 'الهيماتوكريت', names: 'الهيماتوكريت|Hematocrit|\\bHct\\b', units: '%' },
  { field: 'platelets', label: 'الصفائح الدموية', names: 'الصفائح الدموية|Platelets|\\bPlt\\b', units: 'ألف/مم3|thousand/mm3' },
  { field: 'vitaminD', label: 'فيتامين د', names: 'فيتامين د|Vitamin D', units: 'نانوجرام/مل|ng/mL' },
];

function normalizeUnits(text: string): string {
  return text.replace(/³/g, '3').replace(/²/g, '2');
}

/**
 * تستخرج حقائق مقترحة (قيمة + وحدة + ثقة) من نص الـ OCR بقواعد بسيطة.
 * الثقة 0.95 لو الوحدة موجودة، و0.80 لو القيمة من غير وحدة (تحتاج مراجعة بشرية).
 */
export function extractFacts(text: string, page = 1): ExtractedFact[] {
  const clean = normalizeUnits(text);
  const facts: ExtractedFact[] = [];
  for (const f of LAB_FIELDS) {
    const re = new RegExp(`(?:${f.names})\\s*[:\\-]?\\s*(\\d+(?:\\.\\d+)?)\\s*(${f.units})?`, 'i');
    const m = clean.match(re);
    if (!m) continue;
    facts.push({
      field: f.field,
      label: f.label,
      value: Number.parseFloat(m[1]),
      unit: m[2] ?? '',
      confidence: m[2] ? 0.95 : 0.8,
      page,
    });
  }
  return facts;
}
