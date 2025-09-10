import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 15000
});

// Request interceptor to add auth token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Basic endpoints used in MVP
export const AuthAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  householdLogin: (household_code) => api.post('/auth/household-login', { household_code }),
  me: () => api.get('/auth/me')
};

export const SurveyAPI = {
  submit: (payload) => api.post('/health-surveys', payload)
};

export const AIApi = {
  demoPrediction: () => axios.get(process.env.REACT_APP_AI_URL || 'http://localhost:5001/demo-prediction')
};

export default api;
