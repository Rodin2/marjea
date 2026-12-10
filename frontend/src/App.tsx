import { useEffect, useState } from 'react';
import { api } from './api';
import ChatWidget from './components/ChatWidget';
import { I18nProvider, useI18n } from './i18n';
import Documents from './pages/Documents';
import Home from './pages/Home';
import LabExplainer from './pages/LabExplainer';
import { EmergencyCard, Support } from './pages/Misc';
import ProfilePage from './pages/Profile';
import Summary from './pages/Summary';
import Timeline from './pages/Timeline';
import VisitsPage from './pages/Visits';
import type { Page } from './types';

const NAV_IDS: Page[] = ['home', 'profile', 'documents', 'timeline', 'visits', 'summary', 'emergency'];
const NAV_ICONS: Record<Page, string> = {
  home: '🏠',
  profile: '📋',
  documents: '📁',
  timeline: '🕐',
  visits: '📅',
  summary: '🩺',
  emergency: '💳',
  support: '❓',
  lab: '🧪',
};

function AppInner() {
  const { t, trText, toggleLang, lang } = useI18n();
  const [page, setPage] = useState<Page>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(
    () => (localStorage.getItem('marjea-theme') as 'light' | 'dark') || 'light',
  );
  const [online, setOnline] = useState(true);
  const [search, setSearch] = useState('');
  const [labFrom, setLabFrom] = useState<Page>('documents');

  function openLab() {
    setLabFrom(page);
    setPage('lab');
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('marjea-theme', theme);
  }, [theme]);

  useEffect(() => {
    api.health().then((h) => setOnline(h.ok));
  }, [page]);

  function go(p: string) {
    setPage(p as Page);
    window.scrollTo(0, 0);
  }

  const navLabel = (id: Page): string =>
    t(`nav.${id === 'summary' ? 'summary' : id === 'profile' ? 'profile' : id}`);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-mark">▦</div>
          <span className="logo-name">{lang === 'ar' ? 'مرجع' : 'Marjea'}</span>
        </div>
        {NAV_IDS.map((id) => (
          <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => go(id)}>
            <span className="ico">{NAV_ICONS[id]}</span> {navLabel(id)}
          </button>
        ))}
        <div className="nav-sep" />
        <button className={`nav-item ${page === 'support' ? 'active' : ''}`} onClick={() => go('support')}>
          <span className="ico">{NAV_ICONS.support}</span> {t('nav.support')}
        </button>
        <div className="sidebar-user">
          <div className="avatar">{lang === 'ar' ? 'س م' : 'SM'}</div>
          <div>
            <strong>{trText('سلمى محمود')}</strong>
            <div className="muted" style={{ fontSize: 12.5 }}>{t('user.profile')}</div>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="search">
            <span>🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('search.placeholder')}
            />
          </div>
          <div className="topbar-user">
            <button className="icon-btn" onClick={toggleLang} title={t('lang.toggleTitle')}>
              🌐 {t('lang.toggle')}
            </button>
            <button className="icon-btn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title={lang === 'ar' ? 'تبديل الوضع' : 'Toggle theme'}>
              {theme === 'light' ? t('theme.dark') : t('theme.light')}
            </button>
            <button className="icon-btn">🔔</button>
            <div className="avatar">{lang === 'ar' ? 'س م' : 'SM'}</div>
            <div>
              <strong>{trText('سلمى محمود')}</strong>
              <div className="muted" style={{ fontSize: 12.5 }}>{t('user.account')}</div>
            </div>
          </div>
        </header>

        <main className="content">
          {!online && (
            <div className="banner">
              ⚠️ {t('banner.offline')}
            </div>
          )}
          {search.trim() && page === 'home' && (
            <div className="banner">
              {t('search.hint', { q: search })}
            </div>
          )}
          {page === 'home' && <Home go={go} />}
          {page === 'profile' && <ProfilePage onExplainLab={openLab} />}
          {page === 'documents' && <Documents onExplainLab={openLab} />}
          {page === 'lab' && <LabExplainer onBack={() => go(labFrom)} />}
          {page === 'timeline' && <Timeline />}
          {page === 'visits' && <VisitsPage go={go} />}
          {page === 'summary' && <Summary />}
          {page === 'emergency' && <EmergencyCard />}
          {page === 'support' && <Support />}
        </main>
      </div>

      <ChatWidget onExplainLab={openLab} onGo={go} />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppInner />
    </I18nProvider>
  );
}
