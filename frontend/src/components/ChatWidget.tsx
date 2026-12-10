import { useEffect, useState } from 'react';
import { api } from '../api';
import {
  addDoctorQuestion,
  CHAT_ACTION_DONE,
  CHAT_ACTION_LABELS,
  detectChatActions,
  type ChatActionId,
} from '../chatActions';
import { useI18n, type Lang } from '../i18n';
import type { ChatReply } from '../types';

interface Msg {
  role: 'user' | 'ai';
  text: string;
  citations?: { label: string; date: string }[];
  /** Action buttons under this AI answer (max 2, from chatActions rules). */
  actions?: ChatActionId[];
  /** The user question this AI answer replied to (needed for "add question"). */
  question?: string;
}

const SEED: Record<Lang, Msg[]> = {
  ar: [
    { role: 'user', text: 'الهيموجلوبين 10.4 ده خطر؟' },
    {
      actions: ['lab'],
      citations: [
        { date: '8 ديسمبر', label: 'صورة دم كاملة · صفحة 1' },
        { date: 'WHO', label: 'مرجع: معدلات الهيموجلوبين' },
      ],
      question: 'الهيموجلوبين 10.4 ده خطر؟',
      role: 'ai',
      text: '10.4 جم/دل أقل من المعدل الطبيعي للستات (12 – 15.5)، وده متفق مع اللي في تقريرك. ده مش تشخيص، والقرار للدكتورة.',
    },
  ],
  en: [
    { role: 'user', text: 'Is hemoglobin 10.4 dangerous?' },
    {
      actions: ['lab'],
      citations: [
        { date: 'Dec 8', label: 'Complete blood count · Page 1' },
        { date: 'WHO', label: 'Reference: Hemoglobin ranges' },
      ],
      question: 'Is hemoglobin 10.4 dangerous?',
      role: 'ai',
      text: '10.4 g/dL is below the normal range for women (12–15.5), and that matches your report. This is not a diagnosis — the decision is your doctor’s.',
    },
  ],
};

const QUICK_AR = ['نتيجة 8 ديسمبر', 'الدوا الحالي', 'الزيارة الجاية', 'جهز سؤال'];
const QUICK_EN = ['Dec 8 result', 'Current medication', 'Upcoming visit', 'Prepare a question'];
const QUICK_SEND_EN: Record<string, string> = {
  'Dec 8 result': 'What was the Dec 8 result?',
  'Current medication': 'What is my current medication?',
  'Upcoming visit': 'When is my upcoming visit?',
  'Prepare a question': 'I want to prepare a question for the doctor about hemoglobin',
};

export default function ChatWidget({
  onExplainLab,
  onGo,
}: {
  onExplainLab: () => void;
  onGo: (p: string) => void;
}) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(() => SEED[lang]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  // If the conversation is still just the seed example, swap it to the new language.
  useEffect(() => {
    setMsgs((m) => (m.length === 2 ? SEED[lang] : m));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setMsgs((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setBusy(true);
    const reply: ChatReply = await api.chat(q);
    setMsgs((m) => [
      ...m,
      {
        actions: detectChatActions(q, reply.kind),
        citations: reply.citations,
        question: q,
        role: 'ai',
        text: reply.answer,
      },
    ]);
    setBusy(false);
  }

  /** Run a chat action button: a real action in the app + a short confirmation. */
  function runAction(id: ChatActionId, msgIndex: number, msg: Msg) {
    if (id === 'doctor-question' && msg.question) addDoctorQuestion(msg.question);
    // The button is used once, then disappears.
    setMsgs((m) => m.map((x, i) => (i === msgIndex ? { ...x, actions: [] } : x)));
    setMsgs((m) => [...m, { role: 'ai', text: CHAT_ACTION_DONE[id][lang] }]);
    if (id === 'lab') onExplainLab();
    if (id === 'visit-draft' || id === 'doctor-question') onGo('visits');
  }

  const quick = lang === 'ar' ? QUICK_AR : QUICK_EN;

  return (
    <>
      {open && (
        <div className="chat-panel">
          <div className="chat-head">
            <span>{t('chat.title')}</span>
            <button className="icon-btn" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          <div className="chat-body">
            {msgs.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                {m.text}
                {m.citations && m.citations.length > 0 && (
                  <div className="cites">
                    {t('chat.sources')}{' '}
                    {m.citations.map((c, j) => (
                      <span key={j}>
                        {c.label} · {c.date}
                        {j < m.citations!.length - 1 ? ' — ' : ''}
                      </span>
                    ))}
                  </div>
                )}
                {m.role === 'ai' && m.actions && m.actions.length > 0 && (
                  <div className="chat-actions">
                    {m.actions.map((a) => (
                      <button
                        key={a}
                        className="chat-action-btn"
                        onClick={() => runAction(a, i, m)}
                      >
                        {CHAT_ACTION_LABELS[a][lang]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="msg ai">{t('chat.thinking')}</div>}
          </div>
          <div className="quick-chips">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() =>
                  send(
                    lang === 'en'
                      ? (QUICK_SEND_EN[q] ?? q)
                      : q === 'جهز سؤال'
                        ? 'عايزة أجهز سؤال للدكتورة عن الهيموجلوبين'
                        : q,
                  )
                }
              >
                {q}
              </button>
            ))}
          </div>
          <div className="chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send(input)}
              placeholder={t('chat.placeholder')}
            />
            <button className="btn" onClick={() => send(input)}>
              ➤
            </button>
          </div>
          <div className="muted" style={{ padding: '0 14px 10px', fontSize: 12 }}>
            {t('chat.footer')}
          </div>
        </div>
      )}
      <button className="chat-fab" onClick={() => setOpen(!open)}>
        {t('chat.fab')}
      </button>
    </>
  );
}
