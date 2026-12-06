import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '') + '/api',
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('am_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || 'Network problem. Check your connection and try again.';
    if (err.response?.status === 401 && !location.pathname.startsWith('/login')) {
      localStorage.removeItem('am_token');
    }
    return Promise.reject(new Error(message));
  }
);

export default api;
