import React from 'react';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

export default function HealthSurvey() {
  const { t } = useTranslation();
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      previouslyDiagnosed: [],
      diagnosisDate: '',
      detectionMethod: 'clinical_diagnosis',
      currentSymptoms: [],
      vulnerableGroup: 'none',
    },
  });

  const onSubmit = async (data) => {
    // For MVP, just show a toast and clear form
    toast.success(t('survey.submitted'));
    reset();
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{t('survey.title')} | {t('app.windowTitle')}</title>
      </Helmet>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold">{t('survey.healthSurvey')}</h2>
          <p className="text-sm text-gray-600">{t('survey.desc')}</p>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('survey.prevDiagnosis')}</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                {['diarrhea', 'cholera', 'typhoid', 'hepatitis_a'].map((d) => (
                  <label key={d} className="flex items-center gap-2">
                    <input type="checkbox" value={d} {...register('previouslyDiagnosed')} className="form-checkbox"/>
                    <span className="capitalize">{d.replace('_',' ')}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('survey.diagnosisDate')}</label>
                <input type="date" className="form-input" {...register('diagnosisDate')} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('survey.detectionMethod')}</label>
                <select className="form-select" {...register('detectionMethod')}>
                  <option value="clinical_diagnosis">{t('survey.method.clinical')}</option>
                  <option value="lab_test">{t('survey.method.lab')}</option>
                  <option value="rapid_test">{t('survey.method.rapid')}</option>
                  <option value="community_report">{t('survey.method.community')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('survey.currentSymptoms')}</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                {['diarrhea', 'vomiting', 'fever', 'jaundice', 'none'].map((s) => (
                  <label key={s} className="flex items-center gap-2">
                    <input type="checkbox" value={s} {...register('currentSymptoms')} className="form-checkbox"/>
                    <span className="capitalize">{s}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('survey.vulnerableGroup')}</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                {['child', 'elderly', 'pregnant', 'none'].map((v) => (
                  <label key={v} className="flex items-center gap-2">
                    <input type="radio" value={v} {...register('vulnerableGroup')} className="form-radio"/>
                    <span className="capitalize">{v}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" className="btn-primary">{t('survey.submit')}</button>
              <button type="button" className="btn-secondary" onClick={() => reset()}>{t('survey.reset')}</button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold">{t('survey.hintsTitle')}</h3>
        </div>
        <div className="card-body text-sm text-gray-700 space-y-2">
          <p>• {t('hygiene.boilWater')}</p>
          <p>• {t('hygiene.coverFood')}</p>
          <p>• {t('hygiene.washHands')}</p>
          <p>• {t('hygiene.keepClean')}</p>
        </div>
      </div>
    </div>
  );
}

