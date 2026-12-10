import { useEffect, useState } from 'react';
import { api } from '../api';
import { useI18n } from '../i18n';
import type { Medication, Profile } from '../types';

const TABS = ['أدوية', 'أشعة وتحاليل', 'روشتات وتقارير', 'أخرى'] as const;
const COUNTS: Record<string, number> = { 'أدوية': 5, 'أشعة وتحاليل': 5, 'روشتات وتقارير': 5, 'أخرى': 3 };

export default function ProfilePage({ onExplainLab }: { onExplainLab?: () => void }) {
  const { t, tr, trText, trDate, lang } = useI18n();
  const [profile, setProfile] = useState<(Profile & { medications: Medication[] }) | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('أدوية');

  useEffect(() => {
    api.profile().then(setProfile);
  }, []);

  if (!profile) return <p className="muted">{t('common.loading')}</p>;
  const meds = profile.medications;

  return (
    <div>
      <h1 className="page-title">{t('profile.title')}</h1>
      <p className="page-sub">{t('profile.sub')}</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="avatar" style={{ width: 64, height: 64, fontSize: 22 }}>{lang === 'ar' ? 'س م' : 'SM'}</div>
            <div>
              <h2 style={{ margin: 0 }}>{trText(profile.name)}</h2>
              <div className="muted">
                {profile.age} {lang === 'ar' ? 'سنة' : 'years'} · {trText(profile.gender)} · {trText(profile.profileType)}
              </div>
              <div className="muted">{t('profile.lastUpdate')} {trDate(profile.lastUpdated)}</div>
            </div>
          </div>
          <div className="grid grid-2" style={{ flex: 1, minWidth: 320 }}>
            <div><div className="muted">{t('profile.address')}</div><strong>{trText(profile.address)}</strong></div>
            <div><div className="muted">{t('profile.phones')}</div><strong>{profile.phones.join(' · ')}</strong></div>
            <div><div className="muted">{t('profile.blood')}</div><strong>{profile.bloodType} · {t('profile.rhPos')}</strong></div>
            <div><div className="muted">{t('profile.weight')}</div><strong>{trText(profile.weight)}</strong></div>
            <div><div className="muted">{t('profile.emergency')}</div><strong>{trText(profile.emergencyContact.name)} · {profile.emergencyContact.phone}</strong></div>
            <div><div className="muted">{t('profile.insurance')}</div><strong>{trText(profile.insurance)}</strong></div>
          </div>
        </div>
      </div>

      <div className="filters" style={{ marginBottom: 14 }}>
        {TABS.map((tb) => (
          <button key={tb} className={`filter-btn ${tab === tb ? 'active' : ''}`} onClick={() => setTab(tb)}>
            {tr(tb)} · {COUNTS[tb]}
          </button>
        ))}
      </div>

      {tab === 'أدوية' && (
        <div className="grid">
          {meds.map((m) => (
            <div key={m.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
              <div>
                <h3>{trText(m.name)}</h3>
                <p className="muted" style={{ margin: '4px 0' }}>{trText(m.dose)}</p>
                <p className="muted">{trText(m.source)}</p>
              </div>
              <div style={{ textAlign: 'end' }}>
                <span className={m.status === 'مستمر' ? 'status-active' : 'status-stopped'}>{tr(m.status)}</span>
                <div className="muted" style={{ marginTop: 10 }}>{t('profile.editDelete')}</div>
              </div>
            </div>
          ))}
          <p className="muted">{t('profile.sectionRecords', { n: meds.length, tab: tr(tab) })}</p>
        </div>
      )}
      {tab === 'أشعة وتحاليل' && (
        <div>
          <div className="card" style={{ marginBottom: 14 }}>
            <h3>{tr('صورة دم كاملة (CBC)')}</h3>
            <p className="muted" style={{ margin: '4px 0' }}>
              {trDate('8 ديسمبر 2026')} · {trText('معمل المختبر')}
            </p>
            <p style={{ margin: '8px 0' }}>
              {trText('الهيموجلوبين')} 10.4 · {tr('منخفض')} · {trText('فيتامين د')} 18 · {tr('منخفض')}
            </p>
            {onExplainLab && (
              <button className="btn" onClick={onExplainLab}>
                {lang === 'ar' ? '🧪 اشرح لي تحليلي' : '🧪 Explain my lab'}
              </button>
            )}
          </div>
          <div className="card">
            <p>{t('profile.sectionSee', { tab: tr(tab), n: COUNTS[tab] })}</p>
          </div>
        </div>
      )}
      {tab !== 'أدوية' && tab !== 'أشعة وتحاليل' && (
        <div className="card">
          <p>{t('profile.sectionSee', { tab: tr(tab), n: COUNTS[tab] })}</p>
        </div>
      )}
    </div>
  );
}
