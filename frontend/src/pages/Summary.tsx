import { useEffect, useState } from 'react';
import { api } from '../api';
import { useI18n } from '../i18n';
import type { SummaryData } from '../types';

export default function Summary() {
  const { t, tr, trText, trDate } = useI18n();
  const [data, setData] = useState<SummaryData | null>(null);
  useEffect(() => {
    api.summary().then(setData);
  }, []);
  if (!data) return <p className="muted">{t('common.loading')}</p>;

  return (
    <div>
      <h1 className="page-title">{t('sum.title')}</h1>
      <p className="page-sub">{t('sum.sub')}</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: 19 }}>{trText(data.patient)}</h3>
            <p className="muted">{trText(data.visit)}</p>
          </div>
          <span className="chip">{t('sum.shared')}</span>
        </div>
        <p className="muted">
          {t('sum.note')}
        </p>
      </div>

      <div className="grid" style={{ marginBottom: 16 }}>
        {data.priorities.map((p, i) => (
          <div key={i} className={`card prio p${i + 1}`}>
            <span className="chip">{tr(p.level)}</span>
            <h3 style={{ marginTop: 8 }}>{trText(p.title)}</h3>
            <p className="muted">{trText(p.detail)}</p>
            {p.question && <p><strong>{trText(p.question)}</strong></p>}
          </div>
        ))}
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3>{t('sum.labs')} <span className="chip">{t('sum.supporting')}</span></h3>
          <p className="muted">{t('sum.labsNote')}</p>
          <table>
            <thead>
              <tr><th>{t('sum.thTest')}</th><th>{t('sum.thResult')}</th><th>{t('sum.thRange')}</th><th>{t('sum.thDate')}</th></tr>
            </thead>
            <tbody>
              {data.labs.map((l) => (
                <tr key={l.name}>
                  <td>{trText(l.name)}</td>
                  <td className={l.result === '4.2' ? '' : 'num-low'}>{l.result}</td>
                  <td>{l.range}</td>
                  <td>{trDate(l.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3>{t('sum.meds')} <span className="chip">{t('sum.supporting')}</span></h3>
          <p className="muted">{t('sum.medsCount')}</p>
          {data.medications.map((m) => (
            <div key={m.name} className="list-row">
              <strong>{trText(m.name)}</strong>
              <span className="muted">{trText(m.dose)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>{t('sum.questions')} <span className="chip">{t('sum.supporting')}</span></h3>
        <p className="muted">{t('sum.questionsNote')}</p>
        {data.questions.map((q, i) => (
          <div key={i} className="list-row">
            <span>{trText(q)}</span>
            <span className="chip">{i + 1}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>{t('sum.decisions')}</h3>
          {data.decisions.map((d, i) => (
            <div key={i} className="list-row">
              <span>{trText(d)}</span>
              <span className="chip">{i + 1}</span>
            </div>
          ))}
          <h3 style={{ marginTop: 16 }}>{t('sum.sources')}</h3>
          {data.sources.map((s) => (
            <div key={s.title} className="list-row">
              <span>{trText(s.title)}</span>
              <span className="muted">{trDate(s.date)}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>{t('sum.limits')}</h3>
          <p className="muted">{trText(data.limits)}</p>
          <button className="btn">{t('sum.ask')}</button>
        </div>
      </div>
    </div>
  );
}
