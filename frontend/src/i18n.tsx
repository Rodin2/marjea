// Simple project i18n (no heavy libraries): Arabic (RTL, Cairo) / English (LTR, Inter).
// The backend still returns Arabic synthetic data; this module translates UI labels
// and the common data labels (doc types, kinds, statuses, months, names) in the frontend.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'ar' | 'en';
const LANG_KEY = 'marjea-lang';
export const REFERENCE_TODAY = new Date(2026, 11, 9); // "today" inside the demo data (1 Oct – 9 Dec 2026)

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const AR_WEEKDAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
export const EN_WEEKDAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const EN_WEEKDAYS_SHORT = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export function monthName(monthIndex: number, lang: Lang): string {
  return lang === 'ar' ? AR_MONTHS[monthIndex] : EN_MONTHS[monthIndex];
}

/** Parse Arabic demo dates like "8 ديسمبر 2026" or "8 ديسمبر". */
export function parseArDate(s: string): Date | null {
  const m = s.match(/(\d{1,2})\s+(\S+)\s*(\d{4})?/);
  if (!m) return null;
  const day = Number(m[1]);
  const mi = AR_MONTHS.indexOf(m[2]);
  if (mi < 0 || !day) return null;
  return new Date(Number(m[3] ?? 2026), mi, day);
}

export function formatDate(d: Date, lang: Lang): string {
  if (lang === 'ar') return `${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return `${EN_MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

type Dict = Record<string, string>;
const dict: Record<Lang, Dict> = {
  ar: {
    'nav.home': 'الرئيسية',
    'nav.profile': 'ملفي الطبي',
    'nav.documents': 'المستندات',
    'nav.timeline': 'التايم لاين',
    'nav.visits': 'الزيارات',
    'nav.summary': 'الملخص للطبيب',
    'nav.emergency': 'كارت الطوارئ',
    'nav.support': 'المساعدة والدعم',
    'search.placeholder': 'ابحث في ملفك الطبي...',
    'search.hint': 'بتدوري على «{q}»؟ جرّبي صفحة المستندات أو التايم لاين — البحث الكامل في السجل لسه في النسخة الجاية.',
    'banner.offline': 'الباك إند مش شغال — معروض دلوقتي داتا احتياطية محلية. شغّلي الـ backend على http://localhost:4000 عشان الفرونت يكلم الـ API.',
    'theme.dark': '🌙 داكن',
    'theme.light': '☀️ فاتح',
    'lang.toggle': 'EN | عربي',
    'lang.toggleTitle': 'تبديل اللغة / Switch language',
    'user.profile': 'ملف شخصي · 34 سنة',
    'user.account': 'حساب شخصي',
    'common.loading': 'بيحمّل…',
    'home.title': 'الرئيسية',
    'home.sub': 'كل حاجة في ملفك في مكان واحد، والمساعد معاك في أي صفحة.',
    'home.nextVisit': 'زيارتك الجاية',
    'home.summaryReady': 'الملخص جاهز',
    'home.review': 'راجعها',
    'home.reviewTitle': 'نتيجة محتاجة مراجعة',
    'home.refill': 'اطلب تاني',
    'home.refillTitle': 'دوا هيخلص',
    'home.prepare': 'جهز الزيارة',
    'home.details': 'شوف التفاصيل',
    'home.medicines': 'الأدوية',
    'home.latestTitle': 'آخر حاجة في ملفك',
    'home.last7': 'آخر 7 أيام',
    'home.timelineTitle': 'التايم لاين',
    'home.latestRecords': 'أحدث السجلات',
    'home.timelineAll': 'شوف التايم لاين كامل',
    'home.assistantTitle': 'المساعد يقدر يعمل معاك',
    'home.assistantHint': 'افتحي المساعد من الزرار العائم — بيجاوب من ملفك بس، ومعاه مصادر.',
    'home.chipQuestion': 'جهز سؤال للدكتورة',
    'home.chipSummary': 'لخّص آخر تحليل',
    'home.chipCompare': 'قارن نتيجة بتحليل قديم',
    'home.chipMissing': 'إيه المستندات الناقصة؟',
    'home.vitD': 'فيتامين د · 18',
    'home.vitDSub': 'منخفض · تحليل 22 نوفمبر',
    'home.iron': 'أقراص حديد',
    'home.ironSub': 'باقي 6 أيام على الجرعة الأخيرة',
    'home.docsLine': '{n} مستند في خزنتك · آخر تحديث 8 ديسمبر 2026',
    'profile.title': 'ملف المريض',
    'profile.sub': 'كل اللي في ملفك الطبي في مكان واحد: بياناتك، أدويتك، تحاليلك، وروشتاتك.',
    'profile.address': 'العنوان',
    'profile.phones': 'أرقام احتياطية',
    'profile.blood': 'فصيلة الدم',
    'profile.rhPos': 'ريزوس موجب',
    'profile.weight': 'الوزن',
    'profile.emergency': 'جهة اتصال للطوارئ (مسعف)',
    'profile.insurance': 'التأمين',
    'profile.lastUpdate': 'آخر تحديث',
    'profile.editDelete': 'تعديل · حذف',
    'profile.sectionRecords': '{n} سجلات في قسم {tab} · آخر تحديث 8 ديسمبر 2026',
    'profile.sectionSee': 'قسم «{tab}» فيه {n} سجلات — شوفيها من صفحة المستندات أو التايم لاين.',
    'docs.title': 'مستنداتي',
    'docs.sub': 'الأصل محفوظ زي ما هو. ضيف التفاصيل عشان تلاقيه بعدين.',
    'docs.add': '＋ إضافة مستند',
    'docs.searchPh': 'ابحث بالعنوان أو مقدم الخدمة',
    'docs.count': '{n} مستند',
    'docs.options': '⋯ خيارات',
    'docs.open': '👁 فتح الأصل',
    'docs.edit': '✏️ تعديل',
    'docs.share': '🔗 مشاركة',
    'docs.download': '⬇ تنزيل',
    'docs.delete': '🗑 حذف',
    'docs.empty': 'مفيش مستندات مطابقة للفلتر ده.',
    'tl.title': 'التايم لاين',
    'tl.sub': 'السجلات في الفترة اللي اخترتها، من الأحدث للأقدم.',
    'tl.period': 'الفترة:',
    'tl.recordsInPeriod': '{n} سجلات في الفترة',
    'tl.pickPeriod': 'اختيار الفترة',
    'tl.from': 'من',
    'tl.to': 'إلى',
    'tl.apply': 'تطبيق',
    'tl.clear': 'عرض الكل',
    'tl.today': 'اليوم',
    'tl.last7': 'آخر 7 أيام',
    'tl.last3m': 'آخر 3 شهور',
    'tl.thisYear': 'هذا العام',
    'tl.byYear': 'بالسنة',
    'tl.byMonth': 'بالشهر',
    'tl.byDay': 'باليوم',
    'tl.allPeriod': 'كل الفترات',
    'tl.noRecords': 'مفيش سجلات في الفترة دي — جرّبي فترة أوسع أو ألغي الفلترة.',
    'tl.viewSource': 'عرض المصدر ⌄',
    'tl.source': 'المصدر',
    'tl.date': 'التاريخ',
    'tl.notes': 'الملاحظات',
    'tl.values': 'القيم المستخرجة',
    'tl.autoAdded': 'السجل ده أضيف تلقائياً من مستند رفعته بنفسك في {date}.',
    'tl.viewDoc': '👁 عرض المستند',
    'tl.shareVisit': '🔗 مشاركة في زيارة',
    'tl.selectPrompt': 'اختار سجل من التايم لاين، وهتلاقي هنا تفاصيله كاملة: المصدر، التاريخ، الملاحظات، والقيم المستخرجة.',
    'tl.monthHas': 'فيه سجلات',
    'visits.title': 'الزيارات',
    'visits.sub': 'المساعد جهّز زيارة السبت وراجع ملفك. باقي إنك توافق على الملخص قبل ما يتشارك.',
    'visits.summary': 'ملخص الزيارة',
    'visits.complaint': 'الشكوى الحالية',
    'visits.meds': 'الأدوية الحالية',
    'visits.labs': 'نتائج التحاليل',
    'visits.plan': 'الخطة من آخر زيارة',
    'visits.questions': 'الأسئلة للدكتور',
    'visits.sources': 'المصادر',
    'visits.reviewShare': '← راجع الملخص وشارك',
    'visits.sharingLocked': 'المشاركة مقفولة لحد ما توافق',
    'visits.past': 'زيارات سابقة · {n} زيارات',
    'sum.title': 'الملخص للطبيب',
    'sum.sub': 'ده اللي هيوصل للدكتورة لما توافق على المشاركة — مرتب بالأهم والأخطر الأول.',
    'sum.shared': 'مُشارك بموافقة المريضة',
    'sum.note': 'ملخص من إعداد المريضة ومساعدها، مبني على 3 مستندات وزيارة سابقة، مرتب بالأهم والأخطر الأول، والقيم مكتوبة زي ما هي في المستندات.',
    'sum.labs': 'نتائج التحاليل',
    'sum.meds': 'الأدوية الحالية',
    'sum.supporting': 'مساند',
    'sum.labsNote': 'القيم زي ما هي في المستندات',
    'sum.medsCount': '3 أدوية مستمرة',
    'sum.thTest': 'التحليل',
    'sum.thResult': 'النتيجة',
    'sum.thRange': 'المعدل',
    'sum.thDate': 'التاريخ',
    'sum.questions': 'أسئلة المريضة للزيارة',
    'sum.questionsNote': '3 أسئلة وصلت مع الملخص',
    'sum.decisions': 'اللي محتاج قرار منك',
    'sum.sources': 'مصادر الملخص',
    'sum.limits': 'حدود الملخص',
    'sum.ask': '✨ اسأل عن الملخص',
    'em.title': 'كارت الطوارئ',
    'em.sub': 'بيانات سريعة لأي حد يساعدك في حالة طارئة — من غير ما يفتح ملفك كله.',
    'em.blood': 'فصيلة الدم: A+ · ريزوس موجب',
    'em.contact': 'جهة اتصال للطوارئ',
    'em.insurance': 'التأمين',
    'em.meds': 'أدوية مستمرة',
    'em.qr': 'QR — نسخة للقراءة فقط (placeholder في النموذج الأولي)',
    'em.synthetic': 'داتا اصطناعية للعرض فقط — مش بيانات مريضة حقيقية.',
    'sup.title': 'المساعدة والدعم',
    'sup.sub': 'أسئلة شائعة عن مرجع وملفك الطبي.',
    'sup.q1': 'مين يقدر يشوف ملفي؟',
    'sup.a1': 'محدش، غير لما توافق بنفسك على مشاركة ملخص محدد، والمشاركة مؤقتة وقابلة للإلغاء.',
    'sup.q2': 'المساعد بيشخص أو بيوصف علاج؟',
    'sup.a2': 'لأ. المساعد بيجاوب من ملفك بس ومعاه مصادر، وأي سؤال عن تشخيص أو علاج أو جرعة بيترفض برسالة ثابتة.',
    'sup.q3': 'الداتا اللي في النموذج ده حقيقية؟',
    'sup.a3': 'لأ — كل الداتا اصطناعية للعرض والتجربة فقط.',
    'chat.title': '✦ مساعد مرجع · شغال على ملفك',
    'chat.placeholder': 'اسأل عن ملفك أو عن حاجة طبية…',
    'chat.fab': '✨ اسأل مرجع',
    'chat.sources': 'المصادر:',
    'chat.thinking': 'بفكر…',
    'chat.footer': 'تحب أضيف سؤال للدكتورة عن ده في ملخص الزيارة؟',
    'chat.quickDec8': 'نتيجة 8 ديسمبر',
    'chat.quickMeds': 'الدوا الحالي',
    'chat.quickVisit': 'الزيارة الجاية',
    'chat.quickQuestion': 'جهز سؤال',
  },
  en: {
    'nav.home': 'Home',
    'nav.profile': 'My Medical File',
    'nav.documents': 'Documents',
    'nav.timeline': 'Timeline',
    'nav.visits': 'Visits',
    'nav.summary': 'Doctor Summary',
    'nav.emergency': 'Emergency Card',
    'nav.support': 'Help & Support',
    'search.placeholder': 'Search your medical file...',
    'search.hint': 'Looking for "{q}"? Try Documents or Timeline — full record search is coming in the next version.',
    'banner.offline': 'The backend is not running — showing local fallback data. Start the backend on http://localhost:4000 so the frontend can talk to the API.',
    'theme.dark': '🌙 Dark',
    'theme.light': '☀️ Light',
    'lang.toggle': 'EN | عربي',
    'lang.toggleTitle': 'Switch language / تبديل اللغة',
    'user.profile': 'Personal file · 34 years',
    'user.account': 'Personal account',
    'common.loading': 'Loading…',
    'home.title': 'Home',
    'home.sub': 'Everything in your file in one place, with the assistant on every page.',
    'home.nextVisit': 'Your upcoming visit',
    'home.summaryReady': 'Summary ready',
    'home.review': 'Review it',
    'home.reviewTitle': 'Result needs review',
    'home.refill': 'Order again',
    'home.refillTitle': 'Medicine running out',
    'home.prepare': 'Prepare visit',
    'home.details': 'View details',
    'home.medicines': 'Medications',
    'home.latestTitle': 'Latest in your file',
    'home.last7': 'Last 7 days',
    'home.timelineTitle': 'Timeline',
    'home.latestRecords': 'Latest records',
    'home.timelineAll': 'View full timeline',
    'home.assistantTitle': 'What the assistant can do for you',
    'home.assistantHint': 'Open the assistant from the floating button — it answers from your file only, with sources.',
    'home.chipQuestion': 'Prepare a question for the doctor',
    'home.chipSummary': 'Summarize the latest lab',
    'home.chipCompare': 'Compare with an older result',
    'home.chipMissing': 'Which documents are missing?',
    'home.vitD': 'Vitamin D · 18',
    'home.vitDSub': 'Low · Nov 22 lab',
    'home.iron': 'Iron tablets',
    'home.ironSub': '6 days left until the last dose',
    'home.docsLine': '{n} documents in your vault · Last updated Dec 8, 2026',
    'profile.title': 'Patient File',
    'profile.sub': 'Everything in your medical file in one place: your details, medications, labs, and prescriptions.',
    'profile.address': 'Address',
    'profile.phones': 'Backup numbers',
    'profile.blood': 'Blood type',
    'profile.rhPos': 'Rh positive',
    'profile.weight': 'Weight',
    'profile.emergency': 'Emergency contact (paramedic)',
    'profile.insurance': 'Insurance',
    'profile.lastUpdate': 'Last updated',
    'profile.editDelete': 'Edit · Delete',
    'profile.sectionRecords': '{n} records in the {tab} section · Last updated Dec 8, 2026',
    'profile.sectionSee': 'The "{tab}" section has {n} records — see them in Documents or Timeline.',
    'docs.title': 'My Documents',
    'docs.sub': 'The original is kept as is. Add details so you can find it later.',
    'docs.add': '＋ Add document',
    'docs.searchPh': 'Search by title or provider',
    'docs.count': '{n} documents',
    'docs.options': '⋯ Options',
    'docs.open': '👁 Open original',
    'docs.edit': '✏️ Edit',
    'docs.share': '🔗 Share',
    'docs.download': '⬇ Download',
    'docs.delete': '🗑 Delete',
    'docs.empty': 'No documents match this filter.',
    'tl.title': 'Timeline',
    'tl.sub': 'Records in the period you chose, newest first.',
    'tl.period': 'Period:',
    'tl.recordsInPeriod': '{n} records in this period',
    'tl.pickPeriod': 'Choose period',
    'tl.from': 'From',
    'tl.to': 'To',
    'tl.apply': 'Apply',
    'tl.clear': 'Show all',
    'tl.today': 'Today',
    'tl.last7': 'Last 7 days',
    'tl.last3m': 'Last 3 months',
    'tl.thisYear': 'This year',
    'tl.byYear': 'By year',
    'tl.byMonth': 'By month',
    'tl.byDay': 'By day',
    'tl.allPeriod': 'All periods',
    'tl.noRecords': 'No records in this period — try a wider period or clear the filter.',
    'tl.viewSource': 'View source ⌄',
    'tl.source': 'Source',
    'tl.date': 'Date',
    'tl.notes': 'Notes',
    'tl.values': 'Extracted values',
    'tl.autoAdded': 'This record was added automatically from a document you uploaded on {date}.',
    'tl.viewDoc': '👁 View document',
    'tl.shareVisit': '🔗 Share in a visit',
    'tl.selectPrompt': 'Select a record from the timeline to see its full details here: source, date, notes, and extracted values.',
    'tl.monthHas': 'Has records',
    'visits.title': 'Visits',
    'visits.sub': 'The assistant prepared Saturday’s visit and reviewed your file. You still need to approve the summary before it is shared.',
    'visits.summary': 'Visit summary',
    'visits.complaint': 'Current complaint',
    'visits.meds': 'Current medications',
    'visits.labs': 'Lab results',
    'visits.plan': 'Plan from last visit',
    'visits.questions': 'Questions for the doctor',
    'visits.sources': 'Sources',
    'visits.reviewShare': 'Review summary & share →',
    'visits.sharingLocked': 'Sharing is locked until you approve',
    'visits.past': 'Past visits · {n} visits',
    'sum.title': 'Doctor Summary',
    'sum.sub': 'This is what will reach the doctor when you approve sharing — ordered by importance and risk first.',
    'sum.shared': 'Shared with patient consent',
    'sum.note': 'Summary prepared by the patient and her assistant, based on 3 documents and a previous visit, ordered by importance and risk first, with values as written in the documents.',
    'sum.labs': 'Lab results',
    'sum.meds': 'Current medications',
    'sum.supporting': 'Supporting',
    'sum.labsNote': 'Values as written in the documents',
    'sum.medsCount': '3 ongoing medications',
    'sum.thTest': 'Test',
    'sum.thResult': 'Result',
    'sum.thRange': 'Range',
    'sum.thDate': 'Date',
    'sum.questions': 'Patient questions for the visit',
    'sum.questionsNote': '3 questions came with the summary',
    'sum.decisions': 'Needs your decision',
    'sum.sources': 'Summary sources',
    'sum.limits': 'Summary limits',
    'sum.ask': '✨ Ask about the summary',
    'em.title': 'Emergency Card',
    'em.sub': 'Quick details for anyone helping you in an emergency — without opening your whole file.',
    'em.blood': 'Blood type: A+ · Rh positive',
    'em.contact': 'Emergency contact',
    'em.insurance': 'Insurance',
    'em.meds': 'Ongoing medications',
    'em.qr': 'QR — read-only copy (placeholder in the prototype)',
    'em.synthetic': 'Synthetic data for demo only — not a real patient’s data.',
    'sup.title': 'Help & Support',
    'sup.sub': 'Common questions about Marjea and your medical file.',
    'sup.q1': 'Who can see my file?',
    'sup.a1': 'No one, unless you approve sharing a specific summary yourself, and sharing is temporary and revocable.',
    'sup.q2': 'Does the assistant diagnose or prescribe treatment?',
    'sup.a2': 'No. The assistant answers from your file only, with sources, and any question about diagnosis, treatment, or dosage is refused with a fixed message.',
    'sup.q3': 'Is the data in this prototype real?',
    'sup.a3': 'No — all data is synthetic, for demo and testing only.',
    'chat.title': '✦ Marjea Assistant · Working on your file',
    'chat.placeholder': 'Ask about your file or a medical matter…',
    'chat.fab': '✨ Ask Marjea',
    'chat.sources': 'Sources:',
    'chat.thinking': 'Thinking…',
    'chat.footer': 'Want me to add a question for the doctor about this to the visit summary?',
    'chat.quickDec8': 'Dec 8 result',
    'chat.quickMeds': 'Current medication',
    'chat.quickVisit': 'Upcoming visit',
    'chat.quickQuestion': 'Prepare a question',
  },
};

/** Exact translations for known synthetic-data strings (titles, meds, labs, notes…). */
const TEXT_EN: Record<string, string> = {
  'سلمى محمود': 'Salma Mahmoud',
  'سلمى محمود · 34 سنة': 'Salma Mahmoud · 34 years',
  'س م': 'SM',
  'تحليل دم شامل': 'Comprehensive blood test',
  'أشعة على الصدر': 'Chest X-ray',
  'روشتة الضغط': 'Blood pressure prescription',
  'تحليل غدة درقية': 'Thyroid test',
  'تقرير زيارة باطنة': 'Internal medicine visit report',
  'أشعة تلفزيونية على البطن': 'Abdominal ultrasound',
  'روشتة حديد وفيتامين د': 'Iron & vitamin D prescription',
  'تحليل سكر صائم': 'Fasting blood sugar test',
  'تحليل فيتامين د': 'Vitamin D test',
  'أشعة تلفزيونية على الغدة': 'Thyroid ultrasound',
  'روشتة أومبيرازول': 'Omeprazole prescription',
  'تحليل وظائف كلى': 'Kidney function test',
  'أشعة مقطعية على الجيوب الأنفية': 'Sinus CT scan',
  'تقرير خروج من المستشفى': 'Hospital discharge report',
  'تحليل صورة دم كاملة': 'Complete blood count',
  'تحليل إنزيمات الكبد': 'Liver enzymes test',
  'صورة دم كاملة (CBC)': 'Complete blood count (CBC)',
  'صورة دم كاملة': 'Complete blood count',
  'زيارة متابعة – باطنة': 'Follow-up visit – Internal medicine',
  'روشتة جديدة – حديد وفيتامين د': 'New prescription – Iron & vitamin D',
  'أشعة تلفزيونية على الغدة الدرقية': 'Thyroid ultrasound',
  'تقرير زيارة سابقة – طب الأسرة': 'Previous visit report – Family medicine',
  'زيارة باطنة': 'Internal medicine visit',
  'زيارة سابقة': 'Previous visit',
  'الهيموجلوبين 10.4 جم/دل – أقل من المعدل الطبيعي.': 'Hemoglobin 10.4 g/dL – below the normal range.',
  'متابعة أنيميا نقص الحديد. استمرار العلاج لمدة شهرين.': 'Iron-deficiency anemia follow-up. Continue treatment for two months.',
  '3 أدوية – مدة العلاج 60 يوم، وإعادة التحليل بعد شهرين.': '3 medications – 60-day treatment, repeat the lab in two months.',
  'عقدة 8 مم في الفص الأيمن – متابعة بعد 6 شهور.': '8 mm nodule in the right lobe – follow up in 6 months.',
  'مستند ورقي مرفوع – تم استخراج 4 بيانات منه.': 'Paper document uploaded – 4 facts extracted from it.',
  'هيموجلوبين 10.4 جم/دل وهيماتوكريت 32% – أنيميا نقص حديد. الطبيبة طلبت الاستمرار على الحديد وإعادة التحليل بعد شهرين.': 'Hemoglobin 10.4 g/dL and hematocrit 32% – iron-deficiency anemia. The doctor asked to continue iron and repeat the lab in two months.',
  'أقراص حديد 60 مجم': 'Iron tablets 60 mg',
  'فيتامين د 50,000 وحدة': 'Vitamin D 50,000 IU',
  'فيتامين د 50,000': 'Vitamin D 50,000',
  'أومبيرازول 20 مجم': 'Omeprazole 20 mg',
  'باراسيتامول 500 مجم': 'Paracetamol 500 mg',
  'أموكسيسيلين 500 مجم': 'Amoxicillin 500 mg',
  'الهيموجلوبين': 'Hemoglobin',
  'الهيماتوكريت': 'Hematocrit',
  'كرات الدم الحمراء': 'Red blood cells',
  'الصفائح الدموية': 'Platelets',
  'فيتامين د': 'Vitamin D',
  'قرص مرة واحدة يومياً بعد الفطار لمدة 3 شهور.': 'One tablet once daily after breakfast for 3 months.',
  'كبسولة واحدة كل أسبوع لمدة 8 أسابيع.': 'One capsule once a week for 8 weeks.',
  'كبسولة قبل الفطار بنص ساعة.': 'One capsule half an hour before breakfast.',
  'قرص عند اللزوم، بحد أقصى 3 أقراص في اليوم.': 'One tablet when needed, max 3 tablets per day.',
  'كبسولة كل 8 ساعات لمدة 5 أيام، خلصت الكورس.': 'One capsule every 8 hours for 5 days, course finished.',
  'قرص / يوم · من 6 نوفمبر': '1 tablet / day · Since Nov 6',
  'كبسولة / أسبوع · من 6 نوفمبر': '1 capsule / week · Since Nov 6',
  'قبل الفطار · من 6 نوفمبر': 'Before breakfast · Since Nov 6',
  '62 كجم · آخر قياس 8 ديسمبر 2026': '62 kg · Last measured Dec 8, 2026',
  'مصر للتأمين · بوليصة 4482-91 · شبكة B': 'Misr Insurance · Policy 4482-91 · Network B',
  '15 شارع مصدق، الدقي، الجيزة': '15 Mosaddeg St., Dokki, Giza',
  'أحمد محمود (أخ)': 'Ahmed Mahmoud (brother)',
  'أنثى': 'Female',
  'ملف شخصي': 'Personal file',
  'أنيميا نقص حديد – هيموجلوبين 10.4 جم/دل (منخفض)': 'Iron-deficiency anemia – Hemoglobin 10.4 g/dL (low)',
  'فيتامين د 18 نانوجرام/مل (منخفض) – لسه على الجرعة الأسبوعية': 'Vitamin D 18 ng/mL (low) – still on the weekly dose',
  'أومبيرازول مع أقراص الحديد – احتمال نقص امتصاص الحديد': 'Omeprazole with iron tablets – possible reduced iron absorption',
  'آخر تحليل 8 ديسمبر · تعب ودوخة من 5 ديسمبر · على أقراص حديد 60 مجم من 6 نوفمبر.': 'Latest lab Dec 8 · Fatigue and dizziness since Dec 5 · On iron tablets 60 mg since Nov 6.',
  'تحليل 22 نوفمبر · 50,000 وحدة أسبوعياً من 6 نوفمبر · مفيش تحليل متابعة.': 'Nov 22 lab · 50,000 IU weekly since Nov 6 · No follow-up lab yet.',
  'الدواين من 6 نوفمبر · المريضة بتاخدهم في نفس الوقت تقريباً.': 'Both medicines since Nov 6 · The patient takes them at almost the same time.',
  'محتاج قرار: نكمل الحديد شهرين كمان ولا نعيد صورة الدم الأول؟': 'Decision needed: continue iron for two more months, or repeat the blood count first?',
  'محتاج قرار: نرفع الجرعة ولا نكمل 8 أسابيع الأول؟': 'Decision needed: raise the dose, or finish the 8 weeks first?',
  'نكمل الحديد شهرين تانيين ولا نعيد التحليل الأول؟': 'Continue iron for two more months, or repeat the lab first?',
  'فيتامين د 18 محتاج جرعة أعلى من الأسبوعية؟': 'Does vitamin D 18 need a higher-than-weekly dose?',
  'تقرير 8 ديسمبر بيوصف الهيموجلوبين بـ«مقبول»، والمرجع بيقول أقل من 12 منخفض – أنهي الصح؟': 'The Dec 8 report describes hemoglobin as “acceptable”, while the reference says below 12 is low — which is correct?',
  'الاستمرار على الحديد شهرين أو إعادة صورة الدم قبل كده.': 'Continue iron for two months, or repeat the blood count earlier.',
  'رفع جرعة فيتامين د من الأسبوعية؟': 'Raise the vitamin D dose from weekly?',
  'توقيت أومبيرازول بالنسبة للحديد.': 'Omeprazole timing relative to iron.',
  'مكتوب من ملف المريضة ومساعدها، مش تشخيص ومش توصية علاج. القيم زي ما هي في المستندات.': 'Written from the patient’s file and her assistant — not a diagnosis and not a treatment recommendation. Values as written in the documents.',
  'متابعة أنيميا نقص الحديد. آخر هيموجلوبين 10.4 جم/دل وهيماتوكريت 32% في تحليل 8 ديسمبر، والطبيبة طلبت الاستمرار على الحديد وإعادة التحليل بعد شهرين.': 'Iron-deficiency anemia follow-up. Latest hemoglobin 10.4 g/dL and hematocrit 32% on Dec 8; the doctor asked to continue iron and repeat the lab in two months.',
  'هيموجلوبين 10.4 جم/دل (منخفض) · هيماتوكريت 32% (منخفض) · فيتامين د 18 نانوجرام/مل (منخفض).': 'Hemoglobin 10.4 g/dL (low) · Hematocrit 32% (low) · Vitamin D 18 ng/mL (low).',
  '3 أدوية: أقراص حديد 60 مجم بعد الفطار، فيتامين د 50,000 وحدة أسبوعياً، وأومبيرازول 20 مجم قبل الفطار بنص ساعة.': '3 medications: iron tablets 60 mg after breakfast, vitamin D 50,000 IU weekly, and omeprazole 20 mg half an hour before breakfast.',
  'استمرار الحديد شهرين، إعادة صورة دم كاملة بعد شهرين، ومتابعة فيتامين د بعد 8 أسابيع.': 'Continue iron for two months, repeat a complete blood count in two months, and follow up vitamin D in 8 weeks.',
  '3 أسئلة جاهزة، واحد منهم عن فرق بين التقرير والمرجع الطبي.': '3 questions ready, one of them about a difference between the report and the medical reference.',
  '5 أقسام · من 3 مستندات وزيارة سابقة': '5 sections · From 3 documents and a previous visit',
  'صورة دم كاملة (8 ديسمبر) · روشتة (6 ديسمبر) · زيارة (6 ديسمبر)': 'Complete blood count (Dec 8) · Prescription (Dec 6) · Visit (Dec 6)',
  'المساعد محتاج منك حاجتين قبل الزيارة: تأكيد المعاد ورفع تحليل 10 ديسمبر.': 'The assistant needs two things before the visit: confirm the appointment and upload the Dec 10 lab.',
  'ملخص وروشتة · عيادة النيل، الدقي': 'Summary & prescription · Al-Nile Clinic, Dokki',
  'ملخص الزيارة · مركز سمايل، المهندسين': 'Visit summary · Smile Center, Mohandessin',
  'ملخص وروشتة · عيادة الجيزة': 'Summary & prescription · Giza Clinic',
  'روشتة د. هالة فؤاد': 'Dr. Hala Fouad’s prescription',
  'د. هالة فؤاد – باطنة': 'Dr. Hala Fouad – Internal medicine',
  'د. كريم فتحي – أسنان': 'Dr. Karim Fathy – Dentistry',
  'د. منى شاكر – جلدية': 'Dr. Mona Shaker – Dermatology',
  'د. هالة فؤاد': 'Dr. Hala Fouad',
  'د. كريم سامي': 'Dr. Karim Sami',
  'د. كريم فتحي': 'Dr. Karim Fathy',
  'د. منى شاكر': 'Dr. Mona Shaker',
  'حديد 60 مجم · فيتامين د · أومبيرازول': 'Iron 60 mg · Vitamin D · Omeprazole',
};

/** Phrase-level replacements applied (longest first) for data strings without an exact entry. */
const PHRASES: [string, string][] = [
  ['من روشتة د. هالة فؤاد', 'From Dr. Hala Fouad’s prescription'],
  ['من روشتة د. كريم سامي', 'From Dr. Karim Sami’s prescription'],
  ['أضفته بنفسك', 'Added by you'],
  ['سجلتها بنفسك', 'Recorded by you'],
  ['من مستند: عيادة النيل، الدقي', 'From document: Al-Nile Clinic, Dokki'],
  ['من مستند: مركز النور للتصوير', 'From document: Al-Noor Imaging Center'],
  ['من مستند مرفوع من الموبايل', 'From a document uploaded from mobile'],
  ['معمل المختبر · تقرير PDF', 'Al-Mokhtabar Lab · PDF report'],
  ['معمل المختبر', 'Al-Mokhtabar Lab'],
  ['مركز النور للتصوير', 'Al-Noor Imaging Center'],
  ['مستشفى الحياة', 'Al-Hayat Hospital'],
  ['عيادة النيل، الدقي', 'Al-Nile Clinic, Dokki'],
  ['مركز سمايل، المهندسين', 'Smile Center, Mohandessin'],
  ['عيادة الجيزة', 'Giza Clinic'],
  ['سلمى محمود', 'Salma Mahmoud'],
  ['أحمد محمود', 'Ahmed Mahmoud'],
];

const LABEL_EN: Record<string, string> = {
  'الكل': 'All',
  'نتيجة تحليل': 'Lab result',
  'أشعة أو تصوير': 'Imaging',
  'روشتة': 'Prescription',
  'أخرى': 'Other',
  'تحليل': 'Lab',
  'أشعة': 'Imaging',
  'زيارة': 'Visit',
  'مستند': 'Document',
  'مستمر': 'Ongoing',
  'متوقف': 'Stopped',
  'منخفض': 'Low',
  'طبيعي': 'Normal',
  'مرتفع': 'High',
  'أدوية': 'Medications',
  'أشعة وتحاليل': 'Imaging & labs',
  'روشتات وتقارير': 'Prescriptions & reports',
  'أولوية 1': 'Priority 1',
  'أولوية 2': 'Priority 2',
  'أولوية 3': 'Priority 3',
  'الملخص جاهز': 'Summary ready',
  'بالسنة': 'By year',
  'بالشهر': 'By month',
  'باليوم': 'By day',
};

function replaceMonthsWeekdays(s: string): string {
  let out = s;
  AR_WEEKDAYS.forEach((w, i) => {
    out = out.split(w).join(EN_WEEKDAYS[i]);
  });
  AR_MONTHS.forEach((m, i) => {
    out = out.split(m).join(EN_MONTHS[i]);
  });
  out = out.replace(/(\d{1,2}:\d{2})\s*م\b/g, '$1 PM').replace(/(\d{1,2}:\d{2})\s*ص\b/g, '$1 AM');
  return out;
}

export interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Translate a data label (doc type, kind, status, tab…). Arabic is returned as-is. */
  tr: (value: string) => string;
  /** Translate a full data string: exact map, then phrase replacements, then months/weekdays. */
  trText: (value: string) => string;
  /** Translate a date string like "8 ديسمبر 2026" / "السبت 12 ديسمبر 2026 · 6:30 م". */
  trDate: (value: string) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'ar';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar' ? 'مرجع · Marjea — سجلك الصحي' : 'Marjea — Your Health Record';
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  const value = useMemo<I18n>(() => {
    const t = (key: string, vars?: Record<string, string | number>): string => {
      let s = dict[lang][key] ?? dict.ar[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
      return s;
    };
    const tr = (v: string): string => (lang === 'ar' ? v : LABEL_EN[v] ?? replaceMonthsWeekdays(v));
    const trDate = (v: string): string => (lang === 'ar' ? v : replaceMonthsWeekdays(v));
    const trText = (v: string): string => {
      if (lang === 'ar') return v;
      if (TEXT_EN[v]) return TEXT_EN[v];
      let out = v;
      for (const [a, b] of PHRASES) out = out.split(a).join(b);
      out = replaceMonthsWeekdays(out);
      return out;
    };
    return {
      lang,
      setLang: setLangState,
      toggleLang: () => setLangState((l) => (l === 'ar' ? 'en' : 'ar')),
      t,
      tr,
      trDate,
      trText,
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
