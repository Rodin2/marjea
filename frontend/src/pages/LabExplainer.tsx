// "اشرح لي تحليلي" (Lab Explainer) — صفحة الميزة.
// كل بياناتها ونصوصها من الملف المنفصل ../labExplainer (لا شيء منها
// مخلوط في ملفات أخرى). من i18n العام نستخدم فقط ترجمة التاريخ والأسماء.
// Safety rule: explanations describe what a value means in simple words only.
// No diagnosis words, no treatment or dose suggestions — the fixed safety
// sentence is always visible (top and bottom of the page).
import { LAB_CBC, LAB_STRINGS, type LabExplainedValue } from '../labExplainer';
import { useI18n } from '../i18n';

function statusBadge(status: LabExplainedValue['status']): string {
  if (status === 'low') return 'badge-low';
  if (status === 'high') return 'badge-high';
  return 'badge-ok';
}

function trendOf(v: LabExplainedValue): 'down' | 'steady' | 'up' {
  const first = v.history[0]?.value;
  const last = v.history[v.history.length - 1]?.value;
  if (first === undefined || last === undefined) return 'steady';
  if (last < first) return 'down';
  if (last > first) return 'up';
  return 'steady';
}

export default function LabExplainer({ onBack }: { onBack: () => void }) {
  const { trText, trDate, lang } = useI18n();
  const s = LAB_STRINGS[lang];
  const lab = LAB_CBC;

  return (
    <div>
      <button className="filter-btn" onClick={onBack} style={{ marginBottom: 14 }}>
        {s.back}
      </button>

      <h1 className="page-title">{s.title}</h1>
      <p className="page-sub">{s.sub}</p>

      <div className="banner" role="note">
        {s.safety}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px' }}>{trText(lab.title)}</h2>
        <div className="muted">
          {trDate(lab.date)} · {trText(lab.source)}
        </div>
        <div className="muted" style={{ marginTop: 6 }}>{s.synthetic}</div>
      </div>

      <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>{s.valuesTitle}</h2>

      <div className="grid">
        {lab.values.map((v) => {
          const trend = trendOf(v);
          const max = Math.max(...v.history.map((h) => h.value));
          return (
            <div key={v.id} className="card lab-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ fontSize: 18 }}>{trText(v.label)}</h3>
                  <div style={{ fontSize: 26, fontWeight: 800, marginTop: 2 }}>
                    {v.value} <span className="muted" style={{ fontSize: 15, fontWeight: 600 }}>{v.unit[lang]}</span>
                  </div>
                  <div className="muted" style={{ marginTop: 2 }}>
                    {s.range}: {v.range}
                  </div>
                </div>
                <span className={statusBadge(v.status)}>{s[v.status]}</span>
              </div>

              <p style={{ margin: '12px 0 4px', lineHeight: 1.8 }}>
                {v.explanation[lang]}
              </p>
              <div className="muted" style={{ fontSize: 13 }}>
                {s.source}: {trText(v.source)}
              </div>

              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14.5 }}>{s.trend}</strong>
                  <span className="chip">
                    {trend === 'down' ? s.trendDown : trend === 'up' ? s.trendUp : s.trendSteady}
                  </span>
                </div>
                <div className="trend-bars">
                  {v.history.map((h, i) => (
                    <div key={h.date} className="trend-col">
                      <div className="trend-val">{h.value}</div>
                      <div
                        className={`trend-bar ${i === v.history.length - 1 ? 'current' : ''}`}
                        style={{ height: `${Math.max(14, Math.round((h.value / max) * 100))}%` }}
                      />
                      <div className="trend-date">{trDate(h.date)}</div>
                    </div>
                  ))}
                </div>
                <div className="muted" style={{ fontSize: 12.5, marginTop: 6 }}>{s.trendNote}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="banner" role="note" style={{ marginTop: 18 }}>
        {s.safety}
      </div>
    </div>
  );
}
