export interface Medication {
  id: string;
  name: string;
  dose: string;
  source: string;
  status: 'مستمر' | 'متوقف';
}

export interface Profile {
  name: string;
  age: number;
  gender: string;
  profileType: string;
  bloodType: string;
  weight: string;
  address: string;
  phones: string[];
  emergencyContact: { name: string; phone: string };
  insurance: string;
  lastUpdated: string;
}

export interface Doc {
  id: string;
  title: string;
  type: 'نتيجة تحليل' | 'أشعة أو تصوير' | 'روشتة' | 'أخرى';
  source: string;
  date: string;
  month: string;
}

export interface TimelineValue {
  label: string;
  value: string;
  range: string;
  status: 'منخفض' | 'طبيعي' | 'مرتفع';
}

export interface TimelineEntry {
  id: string;
  kind: 'تحليل' | 'أشعة' | 'روشتة' | 'زيارة' | 'مستند';
  title: string;
  summary: string;
  date: string;
  month: string;
  details: { source: string; notes: string; values?: TimelineValue[] };
}

export interface VisitSummary {
  sections: string;
  complaint: string;
  medications: string;
  labs: string;
  plan: string;
  questions: string;
  sources: string;
}

export interface Visits {
  upcoming: { title: string; doctor: string; date: string; place: string; status: string };
  alert: string;
  summary: VisitSummary;
  past: { id: string; doctor: string; date: string; note: string }[];
}

export interface SummaryData {
  patient: string;
  visit: string;
  priorities: { level: string; title: string; detail: string; question: string }[];
  labs: { name: string; result: string; range: string; date: string }[];
  medications: { name: string; dose: string }[];
  questions: string[];
  decisions: string[];
  sources: { title: string; date: string }[];
  limits: string;
}

export interface Citation {
  label: string;
  date: string;
}

export interface ChatReply {
  answer: string;
  citations: Citation[];
  kind: 'answer' | 'refusal' | 'not-recorded';
  model?: string;
}

export type Page =
  | 'home'
  | 'profile'
  | 'documents'
  | 'timeline'
  | 'visits'
  | 'summary'
  | 'emergency'
  | 'support'
  | 'lab';
