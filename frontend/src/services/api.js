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
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (credentials) => apiClient.post('/auth/login', credentials),
  getProfile: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
};

export const branchApi = {
  getAll: () => apiClient.get('/branches'),
  getInventory: (branchId, params) =>
    apiClient.get(`/branches/${branchId}/inventory`, { params }),
};

export const medicineApi = {
  search: (params, config = {}) => apiClient.get('/medicines', { ...config, params }),
  getById: (id, config = {}) => apiClient.get(`/medicines/${id}`, config),
};

export const reservationApi = {
  create: (formData) =>
    apiClient.post('/prescriptions', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: (params) => apiClient.get('/prescriptions', { params }),
  getById: (id) => apiClient.get(`/prescriptions/${id}`),
  getImage: (id) => apiClient.get(`/prescriptions/${id}/image`),
  approve: (id, payload) =>
    apiClient.patch(`/prescriptions/${id}/review`, { ...payload, status: 'APPROVED' }),
  reject: (id, payload) =>
    apiClient.patch(`/prescriptions/${id}/review`, { ...payload, status: 'REJECTED' }),
};

export const reportApi = {
  getBranchReports: (params) => apiClient.get('/reports/branches', { params }),
  getBranchInventory: (branchId, params) =>
    apiClient.get(`/reports/branches/${branchId}/inventory`, { params }),
};

export const chatbotApi = {
  ask: (payload) => apiClient.post('/chatbot/ask', payload),
};

export default apiClient;
