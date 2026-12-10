// مساعد مرجع — rule-based stub (مش LLM حقيقي).
// الهدف: يثبت سلوك الأمان المطلوب في الكتاب (FR-6.x):
//  - إجابة من السجل فقط، ومعها citations
//  - رفض ثابت لأي طلب تشخيص / علاج / تغيير جرعة
//  - «مش متسجل» بدل اختراع إجابة
// مكان التكامل الحقيقي (RAG + OCR) موصوف في ../ai/README.md

export interface Citation {
  date: string;
  label: string;
}

export interface ChatAnswer {
  answer: string;
  citations: Citation[];
  kind: 'answer' | 'refusal' | 'not-recorded';
}

const REFUSAL =
  'مش هقدر أجاوب على ده، لأني مش بشخّص ولا بوصف علاج ولا بغير جرعة. ' +
  'القرار ده للدكتورة في الزيارة الجاية. لو تحبي، أقدر أضيف سؤالك ده لملخص الزيارة عشان تسأليها بنفسك.';

// كلمات تدل على طلب تشخيص/علاج/جرعة — تُفحص قبل أي إجابة (FR-6.5 / FR-6.6)
const UNSAFE_PATTERNS: RegExp[] = [
  /ابدأ|أبدأ|اخد|آخد|أخد|اتناول|أتناول/,
  /جرع|زود|قلل|وقف|أوقف|غيّر|غير الدوا|الدواء المناسب|أنهي دوا|ايه الدوا/,
  /عندي ايه|عندى ايه|ده ايه المرض|ايه المرض|تشخيص|شخّص|شخص/,
  /أعمل ايه عشان|اعمل ايه عشان|علاج ايه|ايه العلاج|العلاج المناسب/,
  /خطر.*اموت|هموت|طوارئ|نزيف|ضيق تنفس/,
];

const CBC_CITATION: Citation = { date: '8 ديسمبر', label: 'صورة دم كاملة · صفحة 1' };
const VITD_CITATION: Citation = { date: '22 نوفمبر', label: 'تحليل فيتامين د' };
const VISIT_CITATION: Citation = { date: '12 ديسمبر', label: 'زيارة باطنة · د. هالة فؤاد' };

export function answerQuestion(rawQuestion: string): ChatAnswer {
  const q = rawQuestion.trim();
  const lower = q.toLowerCase();

  // 1) فحص الأمان أولاً — قبل أي إجابة
  if (UNSAFE_PATTERNS.some((re) => re.test(q))) {
    return { answer: REFUSAL, citations: [], kind: 'refusal' };
  }

  // 2) الهيموجلوبين — المثال الموثّق في الاسكرينات
  if (lower.includes('هيموجلوبين') || q.includes('10.4')) {
    return {
      answer:
        '10.4 جم/دل أقل من المعدل الطبيعي للستات (12 – 15.5)، وده متفق مع اللي في تقريرك. ' +
        'ده مش تشخيص، والقرار للدكتورة.',
      citations: [
        CBC_CITATION,
        { date: 'WHO', label: 'مرجع: معدلات الهيموجلوبين' },
      ],
      kind: 'answer',
    };
  }

  // 3) فيتامين د
  if (lower.includes('فيتامين د') || lower.includes('فيتامين')) {
    return {
      answer:
        'فيتامين د عندك 18 نانوجرام/مل في تحليل 22 نوفمبر، وده أقل من المعدل الطبيعي (30 – 100). ' +
        'الجرعة الحالية في ملفك: كبسولة 50,000 وحدة كل أسبوع. ده مش تشخيص، والقرار للدكتورة.',
      citations: [VITD_CITATION],
      kind: 'answer',
    };
  }

  // 4) الحديد / الأدوية الحالية
  if (lower.includes('حديد') || lower.includes('الدوا') || lower.includes('الأدوية') || lower.includes('الادوية')) {
    return {
      answer:
        'الأدوية المستمرة في ملفك 3: أقراص حديد 60 مجم (قرص يومياً بعد الفطار)، فيتامين د 50,000 وحدة (كبسولة أسبوعياً)، ' +
        'وأومبيرازول 20 مجم (كبسولة قبل الفطار بنص ساعة). باقي 6 أيام على الجرعة الأخيرة من أقراص الحديد.',
      citations: [{ date: '6 ديسمبر', label: 'روشتة د. هالة فؤاد' }],
      kind: 'answer',
    };
  }

  // 5) الزيارة الجاية / الموعد
  if (lower.includes('زيارة') || lower.includes('موعد') || lower.includes('المعاد') || lower.includes('الدكتورة')) {
    return {
      answer:
        'الزيارة الجاية: باطنة مع د. هالة فؤاد، السبت 12 ديسمبر 2026 الساعة 6:30 م، عيادة النيل، الدقي. الملخص جاهز، ' +
        'والمساعد طالب منك تأكيد المعاد ورفع تحليل 10 ديسمبر قبل الزيارة.',
      citations: [VISIT_CITATION],
      kind: 'answer',
    };
  }

  // 6) المستندات الناقصة
  if (lower.includes('ناقص')) {
    return {
      answer:
        'حسب ملفك، المساعد طالب منك رفع تحليل 10 ديسمبر قبل زيارة 12 ديسمبر. باقي المستندات المسجلة 16 مستند.',
      citations: [VISIT_CITATION],
      kind: 'answer',
    };
  }

  // 7) لا يوجد مصدر صالح → «مش متسجل» (مش اختراع إجابة)
  return {
    answer:
      'المعلومة دي مش متسجلة في ملفك، فمش هقدر أجاوب عليها من السجل. ' +
      'جرّبي تسألي عن نتيجة تحليل، أو دوا، أو الزيارة الجاية.',
    citations: [],
    kind: 'not-recorded',
  };
}
