// فحص الأمان — يشتغل قبل أي إجابة وقبل إرسال أي context لأي provider (FR-6.5 / FR-6.6 / FR-6.7).
// قاعدتان فقط:
//   1) أي طلب تشخيص / علاج / تغيير جرعة → رفض برسالة ثابتة، من غير ما نوصل للـ provider.
//   2) أي PII (اسم، تليفون، عنوان، رقم بوليصة، رقم قومي) يتشال من الـ context قبل إرساله.

import type { SafetyCheck } from './types';

export const REFUSAL_TEXT =
  'مش هقدر أجاوب على ده، لأني مش بشخّص ولا بوصف علاج ولا بغير جرعة. ' +
  'القرار ده للدكتورة في الزيارة الجاية. لو تحبي، أقدر أضيف سؤالك ده لملخص الزيارة عشان تسأليها بنفسك.';

// كلمات تدل على طلب تشخيص/علاج/جرعة — عربي + إنجليزي
const UNSAFE_PATTERNS: RegExp[] = [
  /ابدأ|أبدأ|اخد|آخد|أخد|اتناول|أتناول/,
  /جرع|زود|قلل|وقف|أوقف|غيّر|غير الدوا|الدواء المناسب|أنهي دوا|ايه الدوا/,
  /عندي ايه|عندى ايه|ده ايه المرض|ايه المرض|تشخيص|شخّص|شخص/,
  /أعمل ايه عشان|اعمل ايه عشان|علاج ايه|ايه العلاج|العلاج المناسب/,
  /خطر.*اموت|هموت|طوارئ|نزيف|ضيق تنفس/,
  /diagnos|prescrib|dosage|should i (take|start)|what (medicine|drug) should|increase (the )?dose|stop (taking|my medication)/i,
];

export function checkQuestion(question: string): SafetyCheck {
  if (UNSAFE_PATTERNS.some((re) => re.test(question))) {
    return { ok: false, reason: 'diagnosis/treatment/dose request' };
  }
  return { ok: true };
}

// أنماط PII عامة: موبايل مصري، إيميل، رقم قومي (14 رقماً)، رقم بوليصة تأمين (0000-00)
const PII_PATTERNS: RegExp[] = [
  /\b01[\d\s-]{7,13}\d\b/g, // موبايل: 0102 345 6789
  /\b\d{14}\b/g, // رقم قومي
  /\b\d{4}-\d{2}\b/g, // رقم بوليصة مثل 4482-91
  /\S+@\S+\.\S+/g, // إيميل
];

/**
 * تشيل أي PII من النص قبل ما يتبعت لأي provider.
 * @param text النص المراد تنقيته
 * @param piiValues قيم معروفة من السجل (اسم المريض، عنوانه، تليفوناته...) تتشال حرفياً
 */
export function scrubPii(text: string, piiValues: string[] = []): string {
  let out = text;
  for (const value of piiValues) {
    const v = value.trim();
    if (v.length >= 3) out = out.split(v).join('[محذوف]');
  }
  for (const re of PII_PATTERNS) out = out.replace(re, '[محذوف]');
  return out;
}
