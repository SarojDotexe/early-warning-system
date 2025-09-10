import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

export default function HouseholdLogin() {
  const { householdCode } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [householdData, setHouseholdData] = useState(null);

  useEffect(() => {
    if (householdCode) {
      authenticateHousehold(householdCode);
    }
  }, [householdCode]);

  const authenticateHousehold = async (code) => {
    setIsLoading(true);
    try {
      // Demo authentication - in real app, call backend API
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      if (code === 'HH001') {
        const mockData = {
          id: 'household-1',
          code: 'HH001',
          headOfFamily: 'Ram Bahadur',
          familySize: 5,
          village: 'Demo Village',
          district: 'Kamrup',
          waterSource: 'tube_well'
        };
        setHouseholdData(mockData);
        toast.success(t('login.success'));
      } else {
        throw new Error('Invalid household code');
      }
    } catch (error) {
      toast.error(t('login.invalidCode'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="spinner w-8 h-8 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('login.authenticating')}</p>
        </div>
      </div>
    );
  }

  if (!householdData) {
    return (
      <div className="card">
        <div className="card-body text-center">
          <h2 className="text-lg font-semibold mb-2">{t('login.failed')}</h2>
          <p className="text-gray-600 mb-4">{t('login.invalidCodeMessage')}</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            {t('login.goBack')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{t('login.title')} | {t('app.windowTitle')}</title>
      </Helmet>

      {/* Household Info */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold">{t('login.welcomeBack')}</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">{t('household.code')}:</span> {householdData.code}
            </div>
            <div>
              <span className="font-medium">{t('household.head')}:</span> {householdData.headOfFamily}
            </div>
            <div>
              <span className="font-medium">{t('household.size')}:</span> {householdData.familySize}
            </div>
            <div>
              <span className="font-medium">{t('household.village')}:</span> {householdData.village}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="responsive-grid">
        <div className="card">
          <div className="card-body text-center">
            <span className="text-3xl mb-2 block">📋</span>
            <h3 className="font-medium mb-2">{t('household.submitSurvey')}</h3>
            <p className="text-xs text-gray-600 mb-3">{t('household.surveyDesc')}</p>
            <button 
              onClick={() => navigate('/survey')}
              className="btn-primary w-full"
            >
              {t('household.startSurvey')}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-body text-center">
            <span className="text-3xl mb-2 block">🏥</span>
            <h3 className="font-medium mb-2">{t('household.healthStatus')}</h3>
            <p className="text-xs text-gray-600 mb-3">{t('household.statusDesc')}</p>
            <button className="btn-secondary w-full">
              {t('household.viewStatus')}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-body text-center">
            <span className="text-3xl mb-2 block">💡</span>
            <h3 className="font-medium mb-2">{t('household.healthTips')}</h3>
            <p className="text-xs text-gray-600 mb-3">{t('household.tipsDesc')}</p>
            <button className="btn-secondary w-full">
              {t('household.viewTips')}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-body text-center">
            <span className="text-3xl mb-2 block">📞</span>
            <h3 className="font-medium mb-2">{t('household.emergency')}</h3>
            <p className="text-xs text-gray-600 mb-3">{t('household.emergencyDesc')}</p>
            <button className="btn-danger w-full">
              {t('household.callHelp')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
