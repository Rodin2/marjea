import { useI18n } from '../i18n';

export function EmergencyCard() {
  const { t, trText, lang } = useI18n();
  return (
    <div>
      <h1 className="page-title">{t('em.title')}</h1>
      <p className="page-sub">{t('em.sub')}</p>
      <div className="card" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div className="avatar" style={{ width: 64, height: 64, fontSize: 22 }}>{lang === 'ar' ? 'س م' : 'SM'}</div>
          <div>
            <h2 style={{ margin: 0 }}>{trText('سلمى محمود · 34 سنة')}</h2>
            <p className="muted">{t('em.blood')}</p>
          </div>
        </div>
        <div className="list-row"><span className="muted">{t('em.contact')}</span><strong>{trText('أحمد محمود (أخ)')} · 0122 987 6543</strong></div>
        <div className="list-row"><span className="muted">{t('em.insurance')}</span><strong>{trText('مصر للتأمين · بوليصة 4482-91')}</strong></div>
        <div className="list-row"><span className="muted">{t('em.meds')}</span><strong>{trText('حديد 60 مجم · فيتامين د · أومبيرازول')}</strong></div>
        <div className="qr-box">{t('em.qr')}</div>
        <p className="muted">{t('em.synthetic')}</p>
      </div>
    </div>
  );
}

export function Support() {
  const { t } = useI18n();
  return (
    <div>
      <h1 className="page-title">{t('sup.title')}</h1>
      <p className="page-sub">{t('sup.sub')}</p>
      <div className="grid">
        <div className="card">
          <h3>{t('sup.q1')}</h3>
          <p className="muted">{t('sup.a1')}</p>
        </div>
        <div className="card">
          <h3>{t('sup.q2')}</h3>
          <p className="muted">{t('sup.a2')}</p>
        </div>
        <div className="card">
          <h3>{t('sup.q3')}</h3>
          <p className="muted">{t('sup.a3')}</p>
        </div>
      </div>
    </div>
  );
}
