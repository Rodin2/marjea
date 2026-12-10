// تحويل سجل المريض (نفس بنية backend/src/data.json) إلى chunks نصية قصيرة،
// كل chunk مع مصدره وتاريخه ونوعه. لا PII هنا إطلاقاً: الاسم والعنوان
// والتليفونات والبوليصة لا تدخل في أي chunk (FR-6.7).

import type { Chunk, ChunkKind } from './types';

// وحدات معروفة لقيم التحاليل (السجل نفسه لا يسجل الوحدة في كل مكان)
const LAB_UNITS: Record<string, string> = {
  الهيموجلوبين: 'جم/دل',
  الهيماتوكريت: '%',
  'كرات الدم الحمراء': 'مليون/مم³',
  'الصفائح الدموية': 'ألف/مم³',
  'فيتامين د': 'نانوجرام/مل',
};

interface LabRow {
  name?: string;
  result?: string | number;
  range?: string;
  date?: string;
}
interface MedRow {
  name?: string;
  dose?: string;
  status?: string;
  source?: string;
}
interface TimelineValue {
  label?: string;
  value?: string | number;
  range?: string;
  status?: string;
}
interface TimelineRow {
  id?: string;
  kind?: string;
  title?: string;
  date?: string;
  summary?: string;
  details?: { values?: TimelineValue[]; notes?: string };
}
interface DocRow {
  id?: string;
  title?: string;
  type?: string;
  source?: string;
  date?: string;
}
interface VisitRow {
  date?: string;
  doctor?: string;
  note?: string;
  title?: string;
  place?: string;
}

function asArray<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : v === undefined || v === null ? '' : String(v);
}

/** يستخرج تاريخاً عربياً (مثل "6 ديسمبر 2026") من نص حر — لاستخدامه كتاريخ للـ chunk. */
function extractDate(text: string): string {
  return text.match(/\d{1,2} [^\s·,،]+ \d{4}/)?.[0] ?? '';
}

/** يجمع قيم الـ PII من السجل عشان تتشال من الـ context قبل إرساله لأي provider. */
export function collectPii(record: Record<string, unknown>): string[] {
  const out: string[] = [];
  const profile = (record.profile ?? {}) as Record<string, unknown>;
  if (typeof profile.name === 'string') out.push(profile.name);
  if (typeof profile.address === 'string') out.push(profile.address);
  if (typeof profile.insurance === 'string') out.push(profile.insurance);
  for (const p of asArray<string>(profile.phones)) out.push(str(p));
  const ec = (profile.emergencyContact ?? {}) as Record<string, unknown>;
  if (typeof ec.name === 'string') out.push(ec.name);
  if (typeof ec.phone === 'string') out.push(ec.phone);
  return out;
}

export function buildChunks(record: Record<string, unknown>): Chunk[] {
  const chunks: Chunk[] = [];
  const seen = new Set<string>();
  let n = 0;

  const push = (docId: string, text: string, source: string, date: string, kind: ChunkKind) => {
    const key = `${kind}|${text}`;
    if (seen.has(key) || !text.trim()) return;
    seen.add(key);
    n += 1;
    chunks.push({ id: `chunk-${n}`, docId, text: text.trim(), source, date, kind });
  };

  // 1) التحاليل — من الـ timeline (قيم مفصلة) + ملخص الـ labs (فيتامين د مثلاً)
  // نفس القيمة من مصدرين (timeline + الملخص) تتسجل مرة واحدة بس — وإلا تتكرر في الإجابة.
  const labSeen = new Set<string>();
  const pushLab = (
    docId: string,
    label: string,
    value: string,
    range: string,
    status: string,
    source: string,
    date: string,
  ) => {
    const identity = `${label}|${value}`;
    if (labSeen.has(identity)) return;
    labSeen.add(identity);
    const unit = LAB_UNITS[label] ?? '';
    push(
      docId,
      `${label}: ${value}${unit ? ` ${unit}` : ''} — المعدل الطبيعي ${range}${status ? ` (${status})` : ''}.`,
      source,
      date,
      'lab',
    );
  };
  for (const row of asArray<TimelineRow>(record.timeline)) {
    if (row.kind !== 'تحليل') continue;
    for (const v of asArray<TimelineValue>(row.details?.values)) {
      pushLab(str(row.id) || 'tl', str(v.label), str(v.value), str(v.range), str(v.status), str(row.title) || 'تحليل', str(row.date));
    }
  }
  const summary = (record.summary ?? {}) as Record<string, unknown>;
  for (const lab of asArray<LabRow>(summary.labs)) {
    pushLab('summary-labs', str(lab.name), str(lab.result), str(lab.range), '', 'ملخص التحاليل', str(lab.date));
  }

  // 2) الأدوية — docId فريد لكل دواء، والتاريخ يُستخرج من مصدر الروشتة
  asArray<MedRow>(record.medications).forEach((med, i) => {
    push(
      `med-${i + 1}`,
      `دواء: ${str(med.name)} — ${str(med.dose)} (الحالة: ${str(med.status)}).`,
      'الأدوية الحالية',
      extractDate(str(med.source)),
      'medication',
    );
  });

  // 3) الزيارات — القادمة + السابقة
  const visits = (record.visits ?? {}) as Record<string, unknown>;
  const upcoming = visits.upcoming as VisitRow | undefined;
  if (upcoming) {
    push(
      'visit-upcoming',
      `الزيارة الجاية: ${str(upcoming.title)} مع ${str(upcoming.doctor)}، ${str(upcoming.date)}، ${str(upcoming.place)}.`,
      'الزيارة الجاية',
      str(upcoming.date),
      'visit',
    );
  }
  asArray<VisitRow>(visits.past).forEach((pv, i) => {
    push(
      `visit-past-${i + 1}`,
      `زيارة سابقة: ${str(pv.doctor)}، ${str(pv.date)} — ${str(pv.note)}.`,
      'زيارة سابقة',
      str(pv.date),
      'visit',
    );
  });
  for (const row of asArray<TimelineRow>(record.timeline)) {
    if (row.kind === 'زيارة') {
      push(str(row.id) || 'tl', `${str(row.title)}: ${str(row.summary)}`, str(row.title) || 'زيارة', str(row.date), 'visit');
    }
  }

  // 4) الحساسية — فقط لو السجل سجلها (الداتا الاصطناعية الحالية لا تحتوي حساسية)
  for (const a of asArray<{ name?: string; date?: string }>(record.allergies)) {
    push('allergies', `حساسية مسجلة: ${str(a.name)}.`, 'الحساسية', str(a.date), 'allergy');
  }

  // 5) المستندات — عنوان + مصدر + تاريخ كل مستند
  for (const doc of asArray<DocRow>(record.documents)) {
    push(
      str(doc.id) || 'doc',
      `مستند (${str(doc.type)}): ${str(doc.title)} — ${str(doc.source)}، ${str(doc.date)}.`,
      str(doc.title) || 'مستند',
      str(doc.date),
      'document',
    );
  }

  return chunks;
}
