import type { ChatReply, Doc, Profile, SummaryData, TimelineEntry, Visits } from './types';
import { FALLBACK } from './fallback';

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export let apiOnline = true;

async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${BASE}${path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    apiOnline = true;
    return (await res.json()) as T;
  } catch {
    apiOnline = false;
    return fallback;
  }
}

export const api = {
  health: () => get<{ ok: boolean }>('/api/health', { ok: false }),
  profile: () =>
    get<Profile & { medications: import('./types').Medication[] }>(
      '/api/profile',
      { ...FALLBACK.profile, medications: FALLBACK.medications },
    ),
  documents: () => get<Doc[]>('/api/documents', FALLBACK.documents),
  timeline: () => get<TimelineEntry[]>('/api/timeline', FALLBACK.timeline),
  visits: () => get<Visits>('/api/visits', FALLBACK.visits),
  summary: () => get<SummaryData>('/api/summary', FALLBACK.summary),
  chat: async (question: string): Promise<ChatReply> => {
    try {
      const res = await fetch(`${BASE}/api/ai/chat`, {
        body: JSON.stringify({ question }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      apiOnline = true;
      return (await res.json()) as ChatReply;
    } catch {
      apiOnline = false;
      // Fallback نظيف: نفس قواعد الأمان — لا إجابة من غير مصدر
      const en = localStorage.getItem('marjea-lang') === 'en';
      return {
        answer: en
          ? 'The backend is not running right now, so I cannot answer from your record. Start the backend on http://localhost:4000 and try again.'
          : 'الباك إند مش شغال دلوقتي، فمش هقدر أجاوب من السجل. شغّلي الـ backend على http://localhost:4000 وجرّبي تاني.',
        citations: [],
        kind: 'not-recorded',
      };
    }
  },
};
