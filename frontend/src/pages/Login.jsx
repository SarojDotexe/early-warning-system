import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm();
  
  // Determine if this is ASHA or Officer login based on URL
  const loginType = location.pathname.includes('asha') ? 'asha' : 'officer';
  
  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Demo credentials
      const validCredentials = {
        asha: { username: 'asha001', password: 'asha123' },
        officer: { username: 'admin', password: 'admin123' }
      };
      
      const valid = validCredentials[loginType];
      
      if (data.username === valid.username && data.password === valid.password) {
        // Store auth token (mock)
        localStorage.setItem('auth_token', 'demo_token_' + loginType);
        localStorage.setItem('user_role', loginType);
        localStorage.setItem('user_name', data.username);
        
        toast.success(t('login.success'));
        
        // Redirect to appropriate dashboard
        navigate(loginType === 'asha' ? '/asha' : '/officer');
      } else {
        throw new Error('Invalid credentials');
      }
      
    } catch (error) {
      toast.error(t('login.invalidCredentials'));
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>{loginType === 'asha' ? t('asha.login') : t('officer.login')} | {t('app.windowTitle')}</title>
      </Helmet>
      
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
            <span className="text-2xl">{loginType === 'asha' ? '👩‍⚕️' : '👨‍💼'}</span>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {loginType === 'asha' ? t('asha.loginTitle') : t('officer.loginTitle')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {loginType === 'asha' ? t('asha.loginDesc') : t('officer.loginDesc')}
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                {t('login.username')}
              </label>
              <input
                {...register('username', { required: t('login.usernameRequired') })}
                type="text"
                className="form-input"
                placeholder={t('login.enterUsername')}
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                {t('login.password')}
              </label>
              <input
                {...register('password', { required: t('login.passwordRequired') })}
                type="password"
                className="form-input"
                placeholder={t('login.enterPassword')}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex justify-center"
            >
              {isLoading ? (
                <>
                  <div className="spinner w-4 h-4 mr-2"></div>
                  {t('login.signingIn')}
                </>
              ) : (
                t('login.signIn')
              )}
            </button>
          </div>
          
          <div className="text-center">
            <div className="text-sm text-gray-600 bg-yellow-50 border border-yellow-200 rounded p-3">
              <p className="font-medium mb-2">{t('login.demoCredentials')}:</p>
              {loginType === 'asha' ? (
                <p><strong>asha001</strong> / <strong>asha123</strong></p>
              ) : (
                <p><strong>admin</strong> / <strong>admin123</strong></p>
              )}
            </div>
          </div>
        </form>
        
        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="text-primary-600 hover:text-primary-500 text-sm"
          >
            ← {t('login.backToPublic')}
          </button>
        </div>
      </div>
    </div>
  );
}
