import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import RiskBadge from '../components/RiskBadge';

export default function PublicDashboard() {
  const { t } = useTranslation();
  const [householdCode, setHouseholdCode] = useState('');
  const [villageStatus] = useState('green'); // Demo village status
  
  const hygieneCards = [
    { id: 'water', title: t('hygiene.boilWater'), icon: '💧' },
    { id: 'hands', title: t('hygiene.washHands'), icon: '🧼' },
    { id: 'food', title: t('hygiene.coverFood'), icon: '🍽️' },
    { id: 'clean', title: t('hygiene.keepClean'), icon: '🧽' },
  ];

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{t('public.title')} | {t('app.windowTitle')}</title>
      </Helmet>
      
      {/* Village Status Banner */}
      <div className="card">
        <div className="card-body text-center">
          <h2 className="text-lg font-semibold mb-2">{t('public.villageStatus')}</h2>
          <div className="flex items-center justify-center gap-2 mb-4">
            <RiskBadge level={villageStatus} />
            <span className="text-sm text-gray-600">Demo Village, Assam</span>
          </div>
          <p className="text-sm text-gray-700">
            {villageStatus === 'green' && t('public.statusGreen')}
            {villageStatus === 'orange' && t('public.statusOrange')}
            {villageStatus === 'red' && t('public.statusRed')}
          </p>
        </div>
      </div>

      {/* QR Code Login */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">{t('public.householdLogin')}</h3>
        </div>
        <div className="card-body">
          <p className="text-sm text-gray-600 mb-4">{t('public.householdLoginDesc')}</p>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder={t('public.enterHouseholdCode')}
              value={householdCode}
              onChange={(e) => setHouseholdCode(e.target.value)}
              className="form-input flex-1"
            />
            <Link
              to={`/login/household/${householdCode}`}
              className={`btn-primary ${!householdCode ? 'opacity-50 pointer-events-none' : ''}`}
            >
              {t('public.login')}
            </Link>
          </div>
          <div className="mt-3 text-xs text-gray-500">
            {t('public.sampleCode')}: HH001
          </div>
        </div>
      </div>

      {/* Health Survey Quick Access */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">{t('public.healthSurvey')}</h3>
        </div>
        <div className="card-body">
          <p className="text-sm text-gray-600 mb-4">{t('public.surveyDesc')}</p>
          <Link to="/survey" className="btn-primary">
            {t('public.takeSurvey')}
          </Link>
        </div>
      </div>

      {/* Hygiene Tips */}
      <div>
        <h3 className="text-lg font-semibold mb-4">{t('public.hygieneTips')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {hygieneCards.map((card) => (
            <div key={card.id} className="card">
              <div className="card-body flex items-center gap-3">
                <span className="text-2xl">{card.icon}</span>
                <span className="text-sm">{card.title}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="card bg-red-50 border-red-200">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-red-900">{t('public.emergency')}</h3>
        </div>
        <div className="card-body text-red-800">
          <div className="space-y-2 text-sm">
            <div>{t('public.emergencyHealth')}: 108</div>
            <div>{t('public.emergencyASHA')}: +91 9876543210</div>
            <div>{t('public.emergencyDoctor')}: +91 9876543211</div>
          </div>
        </div>
      </div>
    </div>
  );
}
