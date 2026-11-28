import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const checkServerHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

export default apiClient;
