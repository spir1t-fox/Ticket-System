import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

const ticketService = {
  createTicket: async (ticketData) => {
    const response = await api.post('/tickets', ticketData);
    return response.data;
  },

  getTickets: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params.append(key, filters[key]);
      }
    });
    
    const response = await api.get(`/tickets?${params}`);
    return response.data;
  },

  getTicketById: async (ticketId) => {
    const response = await api.get(`/tickets/${ticketId}`);
    return response.data;
  },

  updateTicketStatus: async (ticketId, statusData) => {
    const response = await api.put(`/tickets/${ticketId}/status`, statusData);
    return response.data;
  },

  assignTicket: async (ticketId, assignedTo) => {
    const response = await api.put(`/tickets/${ticketId}/assign`, { assignedTo });
    return response.data;
  },

  getTicketHistory: async (ticketId) => {
    const response = await api.get(`/tickets/${ticketId}/history`);
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await api.get('/admin/reports/dashboard');
    return response.data;
  },

  getTicketReports: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params.append(key, filters[key]);
      }
    });
    
    const response = await api.get(`/admin/reports/tickets?${params}`);
    return response.data;
  }
};

export default ticketService;
