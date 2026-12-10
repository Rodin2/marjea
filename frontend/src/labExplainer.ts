// ===========================================================================
// "اشرح لي تحليلي" (Lab Explainer) — ملف الميزة المنفصل.
// كل ما يخص الميزة يعيش هنا فقط: الأنواع، البيانات الاصطناعية، الشروحات،
// ونصوص الواجهة بالعربي والإنجليزي.
// باقي التطبيق يرتبط بالميزة من مكان واحد فقط: استيراد صفحة LabExplainer
// في App.tsx + زر "اشرح لي تحليلي" في صفحتي المستندات والملف الطبي.
// ---------------------------------------------------------------------------
// الأمان: الشروح بلغة بسيطة تصف معنى القيمة فقط. بلا أي كلمة تشخيص
// (لا "أنيميا" ولا غيرها) وبلا أي اقتراح علاج أو جرعة. جملة الأمان الثابتة
// ظاهرة دائماً أعلى صفحة الشرح وأسفلها.
// الداتا: القيم الحالية من سجل المريضة الاصطناعية (CBC 8 ديسمبر 2026 +
// فيتامين د 22 نوفمبر 2026). القيم السابقة (سبتمبر/أكتوبر) اصطناعية أيضاً
// وموضوعة لتوضيح الاتجاه عبر الزمن فقط — لا بيانات مريضة حقيقية هنا.
// ===========================================================================

export interface LabHistoryPoint {
  date: string;
  value: number;
}

export interface LabExplainedValue {
  id: string;
  label: string;
  value: string;
  unit: { ar: string; en: string };
  range: string;
  status: 'low' | 'normal' | 'high';
  explanation: { ar: string; en: string };
  source: string;
  history: LabHistoryPoint[];
}

export interface LabExplainerData {
  title: string;
  date: string;
  source: string;
  values: LabExplainedValue[];
}

export const LAB_CBC: LabExplainerData = {
  title: 'صورة دم كاملة (CBC)',
  date: '8 ديسمبر 2026',
  source: 'معمل المختبر · تقرير PDF',
  values: [
    {
      id: 'hemoglobin',
      label: 'الهيموجلوبين',
      value: '10.4',
      unit: { ar: 'جم/دل', en: 'g/dL' },
      range: '12 – 15.5',
      status: 'low',
      explanation: {
        ar: 'الهيموجلوبين مادة في الدم تنقل الأكسجين إلى أجزاء الجسم. قيمتك أقل من المعدل الطبيعي.',
        en: 'Hemoglobin is a substance in the blood that carries oxygen around the body. Your value is below the normal range.',
      },
      source: 'صورة دم كاملة (CBC) · 8 ديسمبر 2026',
      history: [
        { date: 'سبتمبر 2026', value: 11.2 },
        { date: 'أكتوبر 2026', value: 10.8 },
        { date: 'ديسمبر 2026', value: 10.4 },
      ],
    },
    {
      id: 'rbc',
      label: 'كرات الدم الحمراء',
      value: '4.2',
      unit: { ar: 'مليون/مم³', en: 'million/µL' },
      range: '4.0 – 5.2',
      status: 'normal',
      explanation: {
        ar: 'كرات الدم الحمراء هي الخلايا التي تحمل الأكسجين في الدم. قيمتك داخل المعدل الطبيعي.',
        en: 'Red blood cells are the cells that carry oxygen in the blood. Your value is within the normal range.',
      },
      source: 'صورة دم كاملة (CBC) · 8 ديسمبر 2026',
      history: [
        { date: 'سبتمبر 2026', value: 4.5 },
        { date: 'أكتوبر 2026', value: 4.4 },
        { date: 'ديسمبر 2026', value: 4.2 },
      ],
    },
    {
      id: 'hematocrit',
      label: 'الهيماتوكريت',
      value: '32',
      unit: { ar: '%', en: '%' },
      range: '36 – 46',
      status: 'low',
      explanation: {
        ar: 'الهيماتوكريت يقيس نسبة كرات الدم الحمراء من حجم الدم الكلي. قيمتك أقل من المعدل الطبيعي.',
        en: 'Hematocrit measures the share of red blood cells in the total blood volume. Your value is below the normal range.',
      },
      source: 'صورة دم كاملة (CBC) · 8 ديسمبر 2026',
      history: [
        { date: 'سبتمبر 2026', value: 35 },
        { date: 'أكتوبر 2026', value: 34 },
        { date: 'ديسمبر 2026', value: 32 },
      ],
    },
    {
      id: 'platelets',
      label: 'الصفائح الدموية',
      value: '240',
      unit: { ar: 'ألف/مم³', en: '×10³/µL' },
      range: '150 – 400',
      status: 'normal',
      explanation: {
        ar: 'الصفائح الدموية تساعد الدم على التجلط عند حدوث جرح. قيمتك داخل المعدل الطبيعي.',
        en: 'Platelets help the blood clot when you get a cut. Your value is within the normal range.',
      },
      source: 'صورة دم كاملة (CBC) · 8 ديسمبر 2026',
      history: [
        { date: 'سبتمبر 2026', value: 260 },
        { date: 'أكتوبر 2026', value: 250 },
        { date: 'ديسمبر 2026', value: 240 },
      ],
    },
    {
      id: 'vitamin-d',
      label: 'فيتامين د',
      value: '18',
      unit: { ar: 'نانوجرام/مل', en: 'ng/mL' },
      range: '30 – 100',
      status: 'low',
      explanation: {
        ar: 'فيتامين د مهم لصحة العظام. قيمتك أقل من المعدل الطبيعي.',
        en: 'Vitamin D is important for bone health. Your value is below the normal range.',
      },
      source: 'تحليل فيتامين د · 22 نوفمبر 2026',
      history: [
        { date: 'سبتمبر 2026', value: 22 },
        { date: 'أكتوبر 2026', value: 20 },
        { date: 'نوفمبر 2026', value: 18 },
      ],
    },
  ],
};

/** نصوص واجهة الميزة (الزر والعناوين وجملة الأمان) — عربي/إنجليزي. */
export const LAB_STRINGS = {
  ar: {
    title: 'اشرح لي تحليلي',
    sub: 'شرح بسيط لقيم تحليلك بلغة واضحة، مع مصدر كل قيمة واتجاهها عبر الزمن.',
    back: '← رجوع',
    source: 'المصدر',
    range: 'المعدل الطبيعي',
    trend: 'الاتجاه عبر الزمن',
    trendDown: '↓ نازل',
    trendSteady: '→ ثابت',
    trendUp: '↑ طالع',
    safety: '⚠️ الشرح ده للفهم بس، والتفسير النهائي للطبيب.',
    synthetic:
      'قيم اصطناعية للعرض فقط — مش بيانات مريضة حقيقية، والقيم السابقة لتوضيح الاتجاه بس.',
    explainBtn: '🧪 اشرح لي تحليلي',
    valuesTitle: 'قيم التحليل',
    trendNote: 'القيم السابقة اصطناعية لتوضيح الاتجاه فقط.',
    low: 'منخفض',
    normal: 'طبيعي',
    high: 'مرتفع',
  },
  en: {
    title: 'Explain my lab',
    sub: 'A plain-language explanation of your lab values, with each value’s source and its trend over time.',
    back: '← Back',
    source: 'Source',
    range: 'Normal range',
    trend: 'Trend over time',
    trendDown: '↓ Going down',
    trendSteady: '→ Steady',
    trendUp: '↑ Going up',
    safety: '⚠️ This explanation is for understanding only — the final interpretation is up to your doctor.',
    synthetic:
      'Synthetic values for demo only — not a real patient’s data, and previous values only illustrate the trend.',
    explainBtn: '🧪 Explain my lab',
    valuesTitle: 'Lab values',
    trendNote: 'Previous values are synthetic, to illustrate the trend only.',
    low: 'Low',
    normal: 'Normal',
    high: 'High',
  },
} as const;
