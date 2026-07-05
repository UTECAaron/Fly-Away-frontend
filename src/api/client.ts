import axios from 'axios';

// Usamos baseURL relativa (vacía) a propósito: las peticiones salen hacia
// el mismo origen (localhost:5173) y el proxy configurado en vite.config.ts
// las reenvía a http://localhost:8080. Esto evita problemas de CORS sin
// tener que modificar el backend.
const api = axios.create({
  baseURL: '',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el token expira o es inválido, el backend devuelve 401.
// Limpiamos la sesión para forzar un nuevo login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default api;
