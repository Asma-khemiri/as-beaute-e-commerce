import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000',
});

/* ------------------------------------------------------------------ */
/*  Interceptor : ajoute automatiquement le token JWT                  */
/* ------------------------------------------------------------------ */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* ------------------------------------------------------------------ */
/*  Interceptor : gère les erreurs 401 (token expiré)                  */
/* ------------------------------------------------------------------ */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide → on nettoie et redirige
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default api;