import axios from 'axios';

const rawBaseURL = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
const baseURL = rawBaseURL
  ? rawBaseURL.endsWith('/api')
    ? rawBaseURL
    : `${rawBaseURL}/api`
  : 'http://localhost:5000/api';

const API = axios.create({
  baseURL,
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle unauthorized errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

export const resumeAPI = {
  upload: (formData) => API.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  create: (data) => API.post('/resume', data),
  getAll: () => API.get('/resume'),
  getById: (id) => API.get(`/resume/${id}`),
  update: (id, data) => API.put(`/resume/${id}`, data),
  delete: (id) => API.delete(`/resume/${id}`),
};

export const aiAPI = {
  match: (data) => API.post('/ai/match', data),
  coverLetter: (data) => API.post('/ai/cover-letter', data),
  interview: (data) => API.post('/ai/interview', data),
  careerRoadmap: (id) => API.post('/ai/career-roadmap', { resumeId: id }),
};

export const applicationAPI = {
  getAll: () => API.get('/applications'),
  create: (data) => API.post('/applications', data),
  update: (id, data) => API.put(`/applications/${id}`, data),
  delete: (id) => API.delete(`/applications/${id}`),
};

export default API;
