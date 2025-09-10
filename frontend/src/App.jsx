import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

import PublicDashboard from './pages/PublicDashboard';
import HouseholdLogin from './pages/HouseholdLogin';
import HealthSurvey from './pages/HealthSurvey';
import Login from './pages/Login';
import AshaDashboard from './pages/AshaDashboard';
import OfficerDashboard from './pages/OfficerDashboard';
import OfflineBanner from './components/OfflineBanner';

function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const languages = [
    { code: 'en', label: 'English' },
    { code: 'as', label: 'অসমীয়া' },
    { code: 'bn', label: 'বাংলা' },
    { code: 'hi', label: 'हिंदी' },
  ];
  return (
    <div className="flex items-center gap-2">
      {languages.map((l) => (
        <button key={l.code} onClick={() => i18n.changeLanguage(l.code)} className="px-2 py-1 text-sm rounded hover:bg-gray-100">
          {l.label}
        </button>
      ))}
    </div>
  );
}

function NavBar() {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-block w-8 h-8 rounded-lg bg-primary-600" />
          <div>
            <h1 className="text-base font-semibold text-gray-900">{t('app.title')}</h1>
            <p className="text-xs text-gray-500">{t('app.subtitle')}</p>
          </div>
        </Link>
        <nav className="hidden sm:flex items-center gap-4 text-sm">
          <Link to="/" className="hover:text-primary-700">{t('nav.public')}</Link>
          <Link to="/login/asha" className="hover:text-primary-700">{t('nav.asha')} Login</Link>
          <Link to="/login/officer" className="hover:text-primary-700">{t('nav.officer')} Login</Link>
        </nav>
        <LanguageSwitcher />
      </div>
    </header>
  );
}

export default function App() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Helmet>
        <title>{t('app.windowTitle')}</title>
      </Helmet>
      <a href="#main" className="skip-link">{t('a11y.skipToContent')}</a>
      <OfflineBanner />
      <NavBar />
      <main id="main" className="max-w-7xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<PublicDashboard />} />
          <Route path="/login/household/:householdCode" element={<HouseholdLogin />} />
          <Route path="/survey" element={<HealthSurvey />} />
          <Route path="/login/asha" element={<Login />} />
          <Route path="/login/officer" element={<Login />} />
          <Route path="/asha" element={<AshaDashboard />} />
          <Route path="/officer" element={<OfficerDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 text-sm text-gray-600 flex items-center justify-between">
          <p>© {new Date().getFullYear()} {t('app.footer')}</p>
          <div className="flex gap-4">
            <a href="/docs" className="hover:text-primary-700">Docs</a>
            <a href="/privacy" className="hover:text-primary-700">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

