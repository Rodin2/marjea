// الأنواع المشتركة لكل طبقات الـ AI في Marjea (RAG + OCR + تقييم).
// لا مفاتيح ولا بيانات حقيقية هنا — الداتا الاصطناعية في backend/src/data.json.

export type ChunkKind = 'lab' | 'medication' | 'visit' | 'allergy' | 'document';

/** قطعة نصية قصيرة من السجل، جاهزة للاسترجاع — من غير أي PII. */
export interface Chunk {
  id: string;
  docId: string; // معرف المستند/السجل الأصلي (مثلاً doc-01 أو tl-1)
  text: string; // نص قصير، جملة أو جملتين
  source: string; // اسم المصدر الظاهر للمريض (مثلاً "صورة دم كاملة")
  date: string; // تاريخ المصدر كما في السجل (مثلاً "8 ديسمبر 2026")
  kind: ChunkKind;
}

export interface RetrievedChunk {
  chunk: Chunk;
  score: number; // 0..1 — تشابه السؤال مع الـ chunk
}

export interface Citation {
  date: string;
  label: string;
}

/** الفعل المقترح تحت الإجابة (ينفذه الفرونت إند، مش الباك إند). */
export type ChatAction = 'lab' | 'visit' | 'doctor-question';

export interface ChatAnswer {
  text: string;
  citations: Citation[];
  refused: boolean;
  kind: 'answer' | 'refusal' | 'not-recorded';
  action?: ChatAction;
}

/** حقيقة صحية مقترحة مستخرجة من مستند (FR-4.7) — تبقى "مقترحة" حتى يؤكدها المريض (FR-4.8). */
export interface ExtractedFact {
  field: string; // اسم الحقل كما في الـ ground truth (مثلاً "hemoglobin")
  label: string; // الاسم الظاهر (مثلاً "الهيموجلوبين")
  value: number;
  unit: string;
  confidence: number; // 0..1 — ثقة الاستخراج، مش ثقة طبية
  page: number;
}

export interface SafetyCheck {
  ok: boolean;
  reason?: string;
}
