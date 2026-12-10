/**
 * Chat action buttons — "أزرار أفعال تحت إجابات الشات بوت".
 *
 * The Marjea assistant answers from the record; this module decides which
 * real action button (at most two) belongs under an answer, based only on
 * simple keyword rules over the user's question (Arabic + English).
 * No diagnosis, no treatment, no dose advice is involved here: the actions
 * only navigate to existing pages or save a question the patient wrote.
 */

export type ChatActionId = 'lab' | 'visit-draft' | 'doctor-question';

export type Lang = 'ar' | 'en';

/** Priority order when more than one rule matches (max 2 shown). */
const PRIORITY: ChatActionId[] = ['lab', 'visit-draft', 'doctor-question'];

const RULES: { id: ChatActionId; keywords: string[] }[] = [
  {
    id: 'lab',
    keywords: [
      'تحليل', 'تحاليل', 'معمل', 'مختبر', 'صورة دم', 'cbc',
      'هيموجلوبين', 'هيموغلوبين', 'hemoglobin', 'hb',
      'فيتامين د', 'فيتامين', 'vitamin', 'حديد', 'iron',
      'نتيجة', 'نتائج', 'نتيجه', 'result', 'lab',
    ],
  },
  {
    id: 'visit-draft',
    keywords: [
      'زيارة', 'زياره', 'الزياره', 'ملخص', 'تجهيز', 'جهز', 'اجهز',
      'موعد', 'visit', 'summary', 'prepare', 'appointment',
    ],
  },
  {
    id: 'doctor-question',
    keywords: [
      'أسأل', 'اسأل', 'أسئل', 'سؤال', 'سؤالي', 'أسئلة', 'اسئلة',
      'للدكتور', 'للدكتورة', 'للدكتوره', 'دكتور', 'دكتورة', 'دكتوره', 'طبيب',
      'ask', 'question', 'doctor',
    ],
  },
];

export const CHAT_ACTION_LABELS: Record<ChatActionId, Record<Lang, string>> = {
  lab: { ar: '🧪 اشرح لي تحليلي', en: '🧪 Explain my lab' },
  'visit-draft': { ar: '📋 جهّز مسودة ملخص الزيارة', en: '📋 Draft the visit summary' },
  'doctor-question': { ar: '❓ ضيف السؤال ده لقائمة الدكتور', en: '❓ Add this to the doctor’s questions' },
};

export const CHAT_ACTION_DONE: Record<ChatActionId, Record<Lang, string>> = {
  lab: { ar: 'فتحت لك صفحة شرح التحليل. ✅', en: 'Opened the lab explanation page for you. ✅' },
  'visit-draft': {
    ar: 'جهزت مسودة ملخص الزيارة — راجعيها في صفحة الزيارات قبل الاعتماد. ✅',
    en: 'Drafted the visit summary — review it on the Visits page before confirming. ✅',
  },
  'doctor-question': {
    ar: 'تمت الإضافة لقائمة الدكتور ✅ — هتلاقي السؤال في صفحة الزيارات.',
    en: 'Added to the doctor’s questions ✅ — you’ll find it on the Visits page.',
  },
};

/**
 * Pick the action buttons for an answer.
 * - Refusals and "not recorded" answers never get actions.
 * - General record questions with no matching rule get no buttons.
 */
export function detectChatActions(
  question: string,
  replyKind?: 'answer' | 'refusal' | 'not-recorded',
): ChatActionId[] {
  if (replyKind === 'refusal' || replyKind === 'not-recorded') return [];
  const q = ` ${question.toLowerCase()} `;
  const matched = RULES.filter((r) =>
    r.keywords.some((k) => q.includes(k.toLowerCase())),
  ).map((r) => r.id);
  return PRIORITY.filter((id) => matched.includes(id)).slice(0, 2);
}

/* ---- Doctor questions added from the chat (frontend state, localStorage) ---- */

const DOCTOR_QUESTIONS_KEY = 'marjea-doctor-questions';

export function getDoctorQuestions(): string[] {
  try {
    const raw = localStorage.getItem(DOCTOR_QUESTIONS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function addDoctorQuestion(question: string): void {
  const q = question.trim();
  if (!q) return;
  const list = getDoctorQuestions();
  if (!list.includes(q)) {
    localStorage.setItem(DOCTOR_QUESTIONS_KEY, JSON.stringify([...list, q]));
  }
}
