import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

export const bearer = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const apiError = (error, fallback) => error.response?.data?.message || fallback;

export const checkServerHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

export default apiClient;
