import { useEffect, useState } from 'react';
import { api } from '../api';
import { getDoctorQuestions } from '../chatActions';
import { useI18n } from '../i18n';
import type { Visits } from '../types';

export default function VisitsPage({ go }: { go: (p: string) => void }) {
  const { t, trText, trDate, lang } = useI18n();
  const [data, setData] = useState<Visits | null>(null);
  // Questions the patient added from the chatbot ("add this to the doctor's questions").
  const [chatQuestions] = useState<string[]>(() => getDoctorQuestions());
  useEffect(() => {
    api.visits().then(setData);
  }, []);
  if (!data) return <p className="muted">{t('common.loading')}</p>;
  const s = data.summary;

  return (
    <div>
      <h1 className="page-title">{t('visits.title')}</h1>
      <p className="page-sub">{t('visits.sub')}</p>

      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: 19 }}>{trText(data.upcoming.title)} – {trText(data.upcoming.doctor)}</h3>
            <p className="muted">
              {trDate(data.upcoming.date)} · {trText(data.upcoming.place)}
            </p>
          </div>
          <span className="chip">{trText(data.upcoming.status)}</span>
        </div>
      </div>

      <div className="banner">⚠️ {trText(data.alert)}</div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>{t('visits.summary')}</h3>
        <p className="muted">{trText(s.sections)}</p>
        <div className="list-row"><strong>{t('visits.complaint')}</strong><span style={{ maxWidth: '70%' }}>{trText(s.complaint)}</span></div>
        <div className="list-row"><strong>{t('visits.meds')}</strong><span style={{ maxWidth: '70%' }}>{trText(s.medications)}</span></div>
        <div className="list-row"><strong>{t('visits.labs')}</strong><span style={{ maxWidth: '70%' }}>{trText(s.labs)}</span></div>
        <div className="list-row"><strong>{t('visits.plan')}</strong><span style={{ maxWidth: '70%' }}>{trText(s.plan)}</span></div>
        <div className="list-row"><strong>{t('visits.questions')}</strong><span style={{ maxWidth: '70%' }}>{trText(s.questions)}</span></div>
        <div className="list-row"><strong>{t('visits.sources')}</strong><span style={{ maxWidth: '70%' }}>{trText(s.sources)}</span></div>
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <button className="btn" onClick={() => go('summary')}>{t('visits.reviewShare')}</button>
          <button className="btn btn-ghost">{t('visits.sharingLocked')}</button>
        </div>
      </div>

      {chatQuestions.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3>{t('visits.questions')} <span className="chip">💬 {lang === 'ar' ? 'من الشات' : 'from the chat'}</span></h3>
          <p className="muted">
            {lang === 'ar'
              ? 'أسئلة ضفتيها من مساعد مرجع — هتظهر مع ملخص الزيارة للدكتورة.'
              : 'Questions you added from the Marjea assistant — they go with the visit summary for the doctor.'}
          </p>
          {chatQuestions.map((q, i) => (
            <div key={i} className="list-row">
              <span>{q}</span>
              <span className="chip">{i + 1}</span>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>{t('visits.past', { n: data.past.length })}</h3>
        {data.past.map((v) => (
          <div key={v.id} className="list-row">
            <div>
              <strong>{trText(v.doctor)}</strong>
              <div className="muted">{trText(v.note)}</div>
            </div>
            <span className="muted">{trDate(v.date)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
