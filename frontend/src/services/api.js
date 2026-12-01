import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('portmed_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const checkServerHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  getProfile: () => apiClient.get('/auth/me'),
};

export const branchApi = {
  getAll: () => apiClient.get('/branches'),
};

export const medicineApi = {
  search: (params) => apiClient.get('/medicines', { params }),
  getById: (id) => apiClient.get(`/medicines/${id}`),
  getBranchStock: (medicineId, branchId) =>
    apiClient.get(`/medicines/${medicineId}/stock`, { params: { branchId } }),
};

export const reservationApi = {
  create: (formData) =>
    apiClient.post('/reservations', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: (params) => apiClient.get('/reservations', { params }),
  approve: (id, payload) => apiClient.patch(`/reservations/${id}/approve`, payload),
  reject: (id, payload) => apiClient.patch(`/reservations/${id}/reject`, payload),
};

export const chatbotApi = {
  ask: (payload) => apiClient.post('/chatbot/ask', payload),
};

export default apiClient;
