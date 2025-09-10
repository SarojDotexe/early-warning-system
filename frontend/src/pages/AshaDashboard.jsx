import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function AshaDashboard() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const { register, handleSubmit, reset } = useForm();

  const onSubmitHousehold = async (data) => {
    console.log('Household data:', data);
    toast.success(t('asha.householdAdded'));
    reset();
  };

  const onSubmitWaterQuality = async (data) => {
    console.log('Water quality:', data);
    toast.success(t('asha.waterQualityAdded'));
    reset();
  };

  const tabs = [
    { id: 'overview', label: t('asha.overview'), icon: '📊' },
    { id: 'household', label: t('asha.newHousehold'), icon: '🏠' },
    { id: 'survey', label: t('asha.healthSurvey'), icon: '📋' },
    { id: 'water', label: t('asha.waterQuality'), icon: '💧' },
    { id: 'sync', label: t('asha.syncData'), icon: '🔄' },
  ];

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{t('asha.title')} | {t('app.windowTitle')}</title>
      </Helmet>

      {/* Header */}
      <div className="card">
        <div className="card-body">
          <h1 className="text-xl font-bold">{t('asha.welcome')}</h1>
          <p className="text-gray-600">{t('asha.welcomeDesc')}</p>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold">15</div>
              <div className="text-gray-600">{t('asha.householdsToday')}</div>
            </div>
            <div className="text-center">
              <div className="font-semibold">8</div>
              <div className="text-gray-600">{t('asha.surveysToday')}</div>
            </div>
            <div className="text-center">
              <div className="font-semibold">3</div>
              <div className="text-gray-600">{t('asha.pendingSync')}</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-risk-green">✓</div>
              <div className="text-gray-600">{t('asha.onlineStatus')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-4 px-6 py-3 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg whitespace-nowrap ${
                  activeTab === tab.id ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:text-primary-700'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="card-body">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('asha.recentActivity')}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <span>📋 {t('asha.surveyCompleted')} - Ram Bahadur (HH001)</span>
                  <span className="text-gray-500">2 hours ago</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <span>🏠 {t('asha.householdRegistered')} - Sita Devi (HH002)</span>
                  <span className="text-gray-500">3 hours ago</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <span>💧 {t('asha.waterTestRecorded')} - Village Well</span>
                  <span className="text-gray-500">1 day ago</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'household' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">{t('asha.registerHousehold')}</h3>
              <form onSubmit={handleSubmit(onSubmitHousehold)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('household.head')}</label>
                    <input type="text" className="form-input" {...register('headOfFamily', { required: true })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('household.size')}</label>
                    <input type="number" min="1" className="form-input" {...register('familySize', { required: true })} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('household.address')}</label>
                  <textarea className="form-textarea" rows="2" {...register('address')} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('household.waterSource')}</label>
                    <select className="form-select" {...register('waterSource')}>
                      <option value="well">Well</option>
                      <option value="tube_well">Tube Well</option>
                      <option value="piped">Piped Water</option>
                      <option value="pond">Pond</option>
                      <option value="tanker">Tanker</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">{t('household.toiletFacility')}</label>
                    <select className="form-select" {...register('toiletFacility')}>
                      <option value="pit_latrine">Pit Latrine</option>
                      <option value="flush_toilet">Flush Toilet</option>
                      <option value="community">Community Toilet</option>
                      <option value="open_defecation">Open Defecation</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center">
                  <input type="checkbox" className="form-checkbox mr-2" {...register('mosquitoBreeding')} />
                  <label className="text-sm">{t('household.mosquitoBreeding')}</label>
                </div>
                <button type="submit" className="btn-primary">{t('asha.register')}</button>
              </form>
            </div>
          )}

          {activeTab === 'survey' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">{t('asha.conductSurvey')}</h3>
              <p className="text-sm text-gray-600 mb-4">{t('asha.surveyDesc')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {['HH001', 'HH002', 'HH003', 'HH004', 'HH005'].map((code) => (
                  <div key={code} className="border rounded-lg p-4">
                    <h4 className="font-medium">{code}</h4>
                    <p className="text-xs text-gray-600 mt-1">Family Size: 5</p>
                    <button className="btn-primary mt-2 w-full">{t('asha.startSurvey')}</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'water' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">{t('asha.waterQualityTest')}</h3>
              <form onSubmit={handleSubmit(onSubmitWaterQuality)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">pH Level</label>
                    <input type="number" step="0.1" className="form-input" {...register('phLevel')} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Turbidity (NTU)</label>
                    <input type="number" step="0.1" className="form-input" {...register('turbidity')} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">TDS (mg/L)</label>
                    <input type="number" className="form-input" {...register('tds')} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <input type="checkbox" className="form-checkbox mr-2" {...register('coliFormPresent')} />
                    <label className="text-sm">Coliform Present</label>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" className="form-checkbox mr-2" {...register('eColiPresent')} />
                    <label className="text-sm">E. Coli Present</label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('household.remarks')}</label>
                  <textarea className="form-textarea" rows="2" {...register('remarks')} />
                </div>
                <button type="submit" className="btn-primary">{t('asha.saveTest')}</button>
              </form>
            </div>
          )}

          {activeTab === 'sync' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('asha.dataSync')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="text-2xl text-green-600 mb-2">✓</div>
                  <div className="text-sm font-medium">12 Synced</div>
                  <div className="text-xs text-gray-600">Households</div>
                </div>
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="text-2xl text-yellow-600 mb-2">⏳</div>
                  <div className="text-sm font-medium">3 Pending</div>
                  <div className="text-xs text-gray-600">Surveys</div>
                </div>
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-2xl text-blue-600 mb-2">📡</div>
                  <div className="text-sm font-medium">Online</div>
                  <div className="text-xs text-gray-600">Connection</div>
                </div>
              </div>
              <button className="btn-primary w-full">{t('asha.syncNow')}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
