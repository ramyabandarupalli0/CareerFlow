import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) =>{
    const token = localStorage.getItem('access_token');
    if(token){
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.detail ||
      error.message ||
      'An unexpected network error occurred.';

    return Promise.reject({
      status: error.response?.status ?? null,
      message,
      data: error.response?.data ?? null,
    });
  }
);

export const systemService = {
  async getRootInfo() {
    const response = await apiClient.get('/');
    return response.data;
  },

  async getAppHealth() {
    const response = await apiClient.get('/api/health');
    return response.data;
  },

  async getDatabaseHealth() {
    const response = await apiClient.get('/api/health/db');
    return response.data;
  },
};

export { API_BASE_URL };
export default apiClient;
