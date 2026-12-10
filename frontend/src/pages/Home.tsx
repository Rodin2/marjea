import { useEffect, useState } from 'react';
import { api } from '../api';
import { useI18n } from '../i18n';
import type { Doc, TimelineEntry, Visits } from '../types';

export default function Home({ go }: { go: (p: string) => void }) {
  const { t, tr, trText, trDate } = useI18n();
  const [visits, setVisits] = useState<Visits | null>(null);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);

  useEffect(() => {
    api.visits().then(setVisits);
    api.timeline().then(setTimeline);
    api.documents().then(setDocs);
  }, []);

  const latest = [...timeline].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);

  return (
    <div>
      <h1 className="page-title">{t('home.title')}</h1>
      <p className="page-sub">{t('home.sub')}</p>

      <div className="grid grid-3">
        <div className="card">
          <span className="chip">{t('home.summaryReady')}</span>
          <h3 style={{ marginTop: 10 }}>{t('home.nextVisit')}</h3>
          <p style={{ fontSize: 19, fontWeight: 800, margin: '4px 0' }}>
            {trText(visits?.upcoming.title ?? '')} — {trText(visits?.upcoming.doctor ?? '')}
          </p>
          <p className="muted">
            {trDate(visits?.upcoming.date ?? '')} · {trText(visits?.upcoming.place ?? '')}
          </p>
          <button className="btn" onClick={() => go('visits')}>
            {t('home.prepare')}
          </button>
        </div>
        <div className="card">
          <span className="chip">{t('home.review')}</span>
          <h3 style={{ marginTop: 10 }}>{t('home.reviewTitle')}</h3>
          <p style={{ fontSize: 19, fontWeight: 800, margin: '4px 0' }}>{t('home.vitD')}</p>
          <p className="muted">{t('home.vitDSub')}</p>
          <button className="btn btn-ghost" onClick={() => go('timeline')}>
            {t('home.details')}
          </button>
        </div>
        <div className="card">
          <span className="chip">{t('home.refill')}</span>
          <h3 style={{ marginTop: 10 }}>{t('home.refillTitle')}</h3>
          <p style={{ fontSize: 19, fontWeight: 800, margin: '4px 0' }}>{t('home.iron')}</p>
          <p className="muted">{t('home.ironSub')}</p>
          <button className="btn btn-ghost" onClick={() => go('profile')}>
            {t('home.medicines')}
          </button>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>{t('home.latestTitle')}</h3>
          <p className="muted">{t('home.last7')}</p>
          {latest.map((e) => (
            <div key={e.id} className="list-row">
              <div>
                <strong>{trText(e.title)}</strong>
                <div className="muted">{trText(e.summary)}</div>
              </div>
              <span className="muted">{trDate(e.date)}</span>
            </div>
          ))}
          <p className="muted" style={{ marginTop: 10 }}>
            {t('home.docsLine', { n: docs.length })}
          </p>
        </div>
        <div className="card">
          <h3>{t('home.timelineTitle')}</h3>
          <p className="muted">{t('home.latestRecords')}</p>
          {timeline.slice(0, 3).map((e) => (
            <div key={e.id} className="list-row">
              <div>
                <strong>{trText(e.title)}</strong>
                <div className="muted">{trText(e.summary)}</div>
              </div>
              <span className="chip">{tr(e.kind)}</span>
            </div>
          ))}
          <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={() => go('timeline')}>
            {t('home.timelineAll')}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>{t('home.assistantTitle')}</h3>
        <div className="filters">
          <button className="filter-btn" onClick={() => go('summary')}>{t('home.chipQuestion')}</button>
          <button className="filter-btn">{t('home.chipSummary')}</button>
          <button className="filter-btn">{t('home.chipCompare')}</button>
          <button className="filter-btn">{t('home.chipMissing')}</button>
        </div>
        <p className="muted" style={{ marginTop: 10 }}>
          {t('home.assistantHint')}
        </p>
      </div>
    </div>
  );
}
