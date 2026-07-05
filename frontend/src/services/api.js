import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid – clear storage but don't force redirect here
      const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('token');
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
};

// Resume endpoints
export const resumeAPI = {
  upload: (formData) => api.post('/resume/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  get: () => api.get('/resume'),
  delete: () => api.delete('/resume'),
};

// Analysis endpoints
export const analysisAPI = {
  trigger: (roleTitle) => api.post('/analysis/trigger', { roleTitle }),
  getDashboard: () => api.get('/analysis/dashboard'),
};

// Roadmap endpoints
export const roadmapAPI = {
  get: () => api.get('/roadmap'),
  toggleTopic: (weekNumber, topicId, completed) =>
    api.put('/roadmap/toggle-topic', { weekNumber, topicId, completed }),
};

// Practice / Coding profile endpoints
export const practiceAPI = {
  getStats: () => api.get('/practice/stats'),
  syncProfile: (platform, username, manualStats) =>
    api.post('/practice/sync', { platform, username, manualStats }),
};

// Interview endpoints
export const interviewAPI = {
  getSession: (roleTitle) => api.get('/interview/session', { params: { roleTitle } }),
  submitAnswer: (sessionId, questionId, userAnswer) =>
    api.post('/interview/answer', { sessionId, questionId, userAnswer }),
  getHistory: () => api.get('/interview/history'),
};

// Company endpoints
export const companyAPI = {
  getList: () => api.get('/company/list'),
  getPrepPlan: (name) => api.get(`/company/${encodeURIComponent(name)}`),
};

export default api;
