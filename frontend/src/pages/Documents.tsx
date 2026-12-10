import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useI18n } from '../i18n';
import type { Doc } from '../types';

const TYPES = ['الكل', 'نتيجة تحليل', 'أشعة أو تصوير', 'روشتة', 'أخرى'] as const;
const ICONS: Record<string, string> = {
  'أشعة أو تصوير': '🖼️',
  'أخرى': '📄',
  'روشتة': '📎',
  'نتيجة تحليل': '🧪',
};

export default function Documents({ onExplainLab }: { onExplainLab?: () => void }) {
  const { t, tr, trText, trDate, lang } = useI18n();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [type, setType] = useState<string>('الكل');
  const [q, setQ] = useState('');
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<string[]>([]);

  useEffect(() => {
    api.documents().then(setDocs);
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { 'الكل': docs.length };
    for (const d of docs) c[d.type] = (c[d.type] ?? 0) + 1;
    return c;
  }, [docs]);

  const visible = docs.filter(
    (d) =>
      !deleted.includes(d.id) &&
      (type === 'الكل' || d.type === type) &&
      (d.title.includes(q) || d.source.includes(q) || trText(d.title).toLowerCase().includes(q.toLowerCase())),
  );

  const months = [...new Set(visible.map((d) => d.month))];

  return (
    <div>
      <h1 className="page-title">{t('docs.title')}</h1>
      <p className="page-sub">{t('docs.sub')}</p>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button className="btn">{t('docs.add')}</button>
        <div className="search" style={{ flex: 1 }}>
          <span>🔍</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('docs.searchPh')} />
        </div>
      </div>

      <div className="filters">
        {TYPES.map((tp) => (
          <button key={tp} className={`filter-btn ${type === tp ? 'active' : ''}`} onClick={() => setType(tp)}>
            {tr(tp)} · {counts[tp] ?? 0}
          </button>
        ))}
      </div>

      <p className="muted" style={{ marginTop: 14 }}>{t('docs.count', { n: visible.length })}</p>

      {months.map((m) => (
        <div key={m}>
          <div className="month-sep">{trDate(m)}</div>
          <div className="doc-grid">
            {visible
              .filter((d) => d.month === m)
              .map((d) => (
                <div key={d.id} className="doc-card">
                  <div className="doc-ico">{ICONS[d.type] ?? '📄'}</div>
                  <h4>{trText(d.title)}</h4>
                  <div className="muted">{tr(d.type)}</div>
                  <div className="muted" style={{ marginTop: 8 }}>
                    {trText(d.source)} · {trDate(d.date)}
                  </div>
                  {d.type === 'نتيجة تحليل' && onExplainLab && (
                    <button className="btn" style={{ marginTop: 12, width: '100%' }} onClick={onExplainLab}>
                      {lang === 'ar' ? '🧪 اشرح لي تحليلي' : '🧪 Explain my lab'}
                    </button>
                  )}
                  <div className="menu" style={{ marginTop: 12 }}>
                    <button
                      className="filter-btn"
                      onClick={() => setOpenMenu(openMenu === d.id ? null : d.id)}
                    >
                      {t('docs.options')}
                    </button>
                    {openMenu === d.id && (
                      <div className="menu-list">
                        <button onClick={() => setOpenMenu(null)}>{t('docs.open')}</button>
                        <button onClick={() => setOpenMenu(null)}>{t('docs.edit')}</button>
                        <button onClick={() => setOpenMenu(null)}>{t('docs.share')}</button>
                        <button onClick={() => setOpenMenu(null)}>{t('docs.download')}</button>
                        <button
                          className="danger"
                          onClick={() => {
                            setDeleted((x) => [...x, d.id]);
                            setOpenMenu(null);
                          }}
                        >
                          {t('docs.delete')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
      {visible.length === 0 && <p className="muted">{t('docs.empty')}</p>}
    </div>
  );
}
