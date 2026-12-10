import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { AR_WEEKDAYS, EN_WEEKDAYS_SHORT, REFERENCE_TODAY, formatDate, monthName, parseArDate, useI18n, type Lang } from '../i18n';
import type { TimelineEntry } from '../types';

const KINDS = ['الكل', 'تحليل', 'أشعة', 'روشتة', 'زيارة', 'مستند'] as const;
const ICONS: Record<string, string> = { 'أشعة': '🖼️', 'تحليل': '🧪', 'روشتة': '📎', 'زيارة': '📅', 'مستند': '📄' };

type Period =
  | { type: 'all' }
  | { type: 'year'; year: number }
  | { type: 'month'; year: number; month: number }
  | { type: 'day'; year: number; month: number; day: number }
  | { type: 'range'; from: Date; to: Date };

const iso = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d: Date, n: number): Date => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
const sameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

function inPeriod(d: Date, p: Period): boolean {
  switch (p.type) {
    case 'all':
      return true;
    case 'year':
      return d.getFullYear() === p.year;
    case 'month':
      return d.getFullYear() === p.year && d.getMonth() === p.month;
    case 'day':
      return sameDay(d, new Date(p.year, p.month, p.day));
    case 'range':
      return d >= p.from && d <= p.to;
  }
}

function periodLabel(p: Period, lang: Lang): string {
  const today = REFERENCE_TODAY;
  switch (p.type) {
    case 'all':
      return lang === 'ar' ? 'كل الفترات' : 'All periods';
    case 'year':
      return String(p.year);
    case 'month':
      return `${monthName(p.month, lang)} ${p.year}`;
    case 'day':
      return formatDate(new Date(p.year, p.month, p.day), lang);
    case 'range':
      return `${formatDate(p.from, lang)} – ${formatDate(p.to, lang)}`;
    default:
      return formatDate(today, lang);
  }
}

export default function Timeline() {
  const { t, tr, trText, trDate, lang } = useI18n();
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [kind, setKind] = useState<string>('الكل');
  const [selected, setSelected] = useState<TimelineEntry | null>(null);
  const [period, setPeriod] = useState<Period>({ type: 'range', from: new Date(2026, 9, 1), to: REFERENCE_TODAY });
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // December
  const [mode, setMode] = useState<'year' | 'month' | 'day'>('day');
  const [fromInput, setFromInput] = useState('2026-10-01');
  const [toInput, setToInput] = useState('2026-12-09');

  useEffect(() => {
    api.timeline().then((list) => {
      setEntries(list);
      setSelected(list[0] ?? null);
    });
  }, []);

  const dated = useMemo(
    () => entries.map((e) => ({ e, d: parseArDate(e.date) })).filter((x) => x.d !== null) as { e: TimelineEntry; d: Date }[],
    [entries],
  );

  const visible = useMemo(
    () => dated.filter(({ e, d }) => (kind === 'الكل' || e.kind === kind) && inPeriod(d, period)).map((x) => x.e),
    [dated, kind, period],
  );

  useEffect(() => {
    if (selected && !visible.some((v) => v.id === selected.id)) setSelected(visible[0] ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const months = [...new Set(visible.map((e) => e.month))];
  const hasOnDay = (y: number, m: number, day: number): boolean =>
    dated.some(({ d }) => sameDay(d, new Date(y, m, day)));
  const hasInMonth = (y: number, m: number): boolean =>
    dated.some(({ d }) => d.getFullYear() === y && d.getMonth() === m);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  // Week starts on Saturday: JS getDay() 0=Sun..6=Sat -> offset (getDay+1)%7
  const firstOffset = (new Date(viewYear, viewMonth, 1).getDay() + 1) % 7;
  const weekdays = lang === 'ar' ? AR_WEEKDAYS : EN_WEEKDAYS_SHORT;

  const pickDay = (day: number) => {
    setMode('day');
    setPeriod({ type: 'day', year: viewYear, month: viewMonth, day });
  };
  const pickMonth = (m: number) => {
    setMode('month');
    setViewMonth(m);
    setPeriod({ type: 'month', year: viewYear, month: m });
  };
  const pickYear = (y: number) => {
    setMode('year');
    setPeriod({ type: 'year', year: y });
  };
  const applyPreset = (which: 'today' | 'last7' | 'last3m' | 'year' | 'all') => {
    if (which === 'today') {
      setMode('day');
      setViewYear(REFERENCE_TODAY.getFullYear());
      setViewMonth(REFERENCE_TODAY.getMonth());
      setPeriod({ type: 'day', year: 2026, month: 11, day: 9 });
    } else if (which === 'last7') {
      setPeriod({ type: 'range', from: addDays(REFERENCE_TODAY, -6), to: REFERENCE_TODAY });
      setFromInput(iso(addDays(REFERENCE_TODAY, -6)));
      setToInput(iso(REFERENCE_TODAY));
    } else if (which === 'last3m') {
      setPeriod({ type: 'range', from: new Date(2026, 9, 1), to: REFERENCE_TODAY });
      setFromInput('2026-10-01');
      setToInput('2026-12-09');
    } else if (which === 'year') {
      setMode('year');
      pickYear(2026);
    } else {
      setPeriod({ type: 'all' });
    }
  };
  const applyCustom = () => {
    const from = new Date(`${fromInput}T00:00:00`);
    const to = new Date(`${toInput}T23:59:59`);
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime()) && from <= to) {
      setPeriod({ type: 'range', from, to });
    }
  };

  const isDaySelected = (day: number): boolean =>
    period.type === 'day' && period.year === viewYear && period.month === viewMonth && period.day === day;

  return (
    <div>
      <h1 className="page-title">{t('tl.title')}</h1>
      <p className="page-sub">{t('tl.sub')}</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <strong>{t('tl.period')}</strong>
          <span className="chip">{periodLabel(period, lang)}</span>
          <span className="muted">{t('tl.recordsInPeriod', { n: visible.length })}</span>
          {period.type !== 'all' && (
            <button className="filter-btn" onClick={() => setPeriod({ type: 'all' })} style={{ marginInlineStart: 'auto' }}>
              ✕ {t('tl.clear')}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          <button className="filter-btn" onClick={() => applyPreset('today')}>{t('tl.today')}</button>
          <button className="filter-btn" onClick={() => applyPreset('last7')}>{t('tl.last7')}</button>
          <button className="filter-btn" onClick={() => applyPreset('last3m')}>{t('tl.last3m')}</button>
          <button className="filter-btn" onClick={() => applyPreset('year')}>{t('tl.thisYear')}</button>
          <button className="filter-btn" onClick={() => applyPreset('all')}>{t('tl.clear')}</button>
          <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <label className="muted">{t('tl.from')}</label>
            <input type="date" className="date-input" value={fromInput} onChange={(e) => setFromInput(e.target.value)} />
            <label className="muted">{t('tl.to')}</label>
            <input type="date" className="date-input" value={toInput} onChange={(e) => setToInput(e.target.value)} />
            <button className="btn" style={{ padding: '7px 16px' }} onClick={applyCustom}>{t('tl.apply')}</button>
          </span>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong>{t('tl.pickPeriod')}</strong>
            <div className="filters">
              {(['year', 'month', 'day'] as const).map((m) => (
                <button
                  key={m}
                  className={`filter-btn ${mode === m ? 'active' : ''}`}
                  onClick={() => {
                    setMode(m);
                    if (m === 'year') pickYear(viewYear);
                    if (m === 'month') pickMonth(viewMonth);
                    if (m === 'day') pickDay(9);
                  }}
                >
                  {t(`tl.by${m === 'year' ? 'Year' : m === 'month' ? 'Month' : 'Day'}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="cal-nav" style={{ marginTop: 12 }}>
            <button className="filter-btn" onClick={() => setViewYear((y) => y - 1)}>‹</button>
            <button className="filter-btn" onClick={() => pickYear(viewYear)} title={t('tl.byYear')}>
              <strong>{viewYear}</strong>
            </button>
            <button className="filter-btn" onClick={() => setViewYear((y) => y + 1)}>›</button>
            <span className="muted">{t('tl.byYear')}</span>
          </div>
          <div className="month-grid" style={{ marginTop: 10 }}>
            {Array.from({ length: 12 }, (_, m) => m).map((m) => (
              <button
                key={m}
                className={`month-btn ${period.type === 'month' && period.month === m && period.year === viewYear ? 'sel' : ''} ${hasInMonth(viewYear, m) ? 'has' : ''}`}
                onClick={() => pickMonth(m)}
                title={hasInMonth(viewYear, m) ? t('tl.monthHas') : undefined}
              >
                {monthName(m, lang)}
                {hasInMonth(viewYear, m) ? ' •' : ''}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="cal-nav">
              <button className="filter-btn" onClick={() => { if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); } else setViewMonth((m) => m - 1); }}>‹</button>
              <strong>{monthName(viewMonth, lang)} {viewYear}</strong>
              <button className="filter-btn" onClick={() => { if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); } else setViewMonth((m) => m + 1); }}>›</button>
            </div>
            <div className="calendar" style={{ marginTop: 10 }}>
              {weekdays.map((d) => (
                <div key={d} className="muted" style={{ fontWeight: 700 }}>{d}</div>
              ))}
              {Array.from({ length: firstOffset }, (_, i) => (
                <div key={`blank-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                <button
                  key={d}
                  className={`day day-btn ${isDaySelected(d) ? 'sel' : ''} ${hasOnDay(viewYear, viewMonth, d) ? 'has' : ''}`}
                  onClick={() => pickDay(d)}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="muted" style={{ marginTop: 8 }}>
              {formatDate(new Date(2026, 9, 1), lang)} – {formatDate(REFERENCE_TODAY, lang)} · {t('tl.last3m')}
            </p>
          </div>
        </div>
      </div>

      <div className="filters" style={{ marginBottom: 16 }}>
        {KINDS.map((k) => (
          <button key={k} className={`filter-btn ${kind === k ? 'active' : ''}`} onClick={() => setKind(k)}>
            {tr(k)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>{t('tl.noRecords')}</p>
          <button className="btn" style={{ marginTop: 12 }} onClick={() => { setPeriod({ type: 'all' }); setKind('الكل'); }}>
            {t('tl.clear')}
          </button>
        </div>
      ) : (
        <div className="timeline-wrap">
          <div>
            {months.map((m) => (
              <div key={m}>
                <div className="month-sep">{trDate(m)} · {visible.filter((e) => e.month === m).length}</div>
                {visible
                  .filter((e) => e.month === m)
                  .map((e) => (
                    <div
                      key={e.id}
                      className={`tl-item ${selected?.id === e.id ? 'selected' : ''}`}
                      onClick={() => setSelected(e)}
                    >
                      <div className="tl-dot">{ICONS[e.kind] ?? '📄'}</div>
                      <div className="tl-body">
                        <div className="muted" style={{ fontSize: 13 }}>
                          {trDate(e.date)} · {tr(e.kind)}
                        </div>
                        <h3 style={{ margin: '4px 0' }}>{trText(e.title)}</h3>
                        <p className="muted" style={{ margin: 0 }}>{trText(e.summary)}</p>
                        <span style={{ color: 'var(--teal)', fontSize: 13 }}>{t('tl.viewSource')}</span>
                      </div>
                    </div>
                  ))}
              </div>
            ))}
          </div>

          <div className="card detail-panel">
            {selected ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0 }}>{trText(selected.title)}</h3>
                  <span className="doc-ico" style={{ margin: 0 }}>{ICONS[selected.kind]}</span>
                </div>
                <div className="list-row"><span className="muted">{t('tl.source')}</span><strong>{trText(selected.details.source)}</strong></div>
                <div className="list-row"><span className="muted">{t('tl.date')}</span><strong>{trDate(selected.date)}</strong></div>
                <div style={{ marginTop: 12 }}>
                  <strong>{t('tl.notes')}</strong>
                  <p className="muted">{trText(selected.details.notes)}</p>
                </div>
                {selected.details.values && (
                  <div style={{ marginTop: 8 }}>
                    <strong>{t('tl.values')}</strong>
                    {selected.details.values.map((v) => (
                      <div key={v.label} className="value-row">
                        <span>{trText(v.label)} <span className="muted">({v.range})</span></span>
                        <span>
                          <strong>{v.value}</strong>{' '}
                          <span className={v.status === 'طبيعي' ? 'badge-ok' : 'badge-low'}>{tr(v.status)}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="muted" style={{ fontSize: 12.5 }}>
                  {t('tl.autoAdded', { date: trDate(selected.date) })}
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn">{t('tl.viewDoc')}</button>
                  <button className="btn btn-ghost">{t('tl.shareVisit')}</button>
                </div>
              </>
            ) : (
              <p className="muted">{t('tl.selectPrompt')}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
