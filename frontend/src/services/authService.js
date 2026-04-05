import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - token expired or invalid
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      // Network error handling
      if (!error.response) {
        const networkError = new Error('Network error. Please check your connection and try again.');
        networkError.response = {
          data: { message: 'Network error. Please check your connection and try again.' }
        };
        throw networkError;
      }
      
      // Server error handling
      if (error.response?.status >= 500) {
        const serverError = new Error('Server error. Please try again later.');
        serverError.response = {
          data: { message: 'Server error. Please try again later.' }
        };
        throw serverError;
      }
      
      // Propagate other errors
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Even if logout fails on backend, clear local storage
      console.warn('Logout request failed:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      // Handle token expiry or invalid token
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw new Error('Session expired. Please login again.');
      }
      
      // Network error handling
      if (!error.response) {
        throw new Error('Network error. Unable to fetch user data.');
      }
      
      throw error;
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      if (!error.response) {
        const networkError = new Error('Network error. Please check your connection and try again.');
        networkError.response = {
          data: { message: 'Network error. Please check your connection and try again.' }
        };
        throw networkError;
      }
      throw error;
    }
  },

  // Firebase authentication endpoints
  firebaseLogin: async (email, password, role) => {
    try {
      const response = await api.post('/auth/firebase-login', { 
        email, 
        password, 
        uid: email, // In real implementation, this would be Firebase UID
        role 
      });
      return response.data;
    } catch (error) {
      if (!error.response) {
        const networkError = new Error('Network error. Please check your connection and try again.');
        networkError.response = {
          data: { message: 'Network error. Please check your connection and try again.' }
        };
        throw networkError;
      }
      throw error;
    }
  },

  createEmployee: async (employeeData) => {
    try {
      const response = await api.post('/auth/create-employee', employeeData);
      return response.data;
    } catch (error) {
      if (!error.response) {
        const networkError = new Error('Network error. Please check your connection and try again.');
        networkError.response = {
          data: { message: 'Network error. Please check your connection and try again.' }
        };
        throw networkError;
      }
      throw error;
    }
  },

  // Ticket management methods
  createTicket: async (ticketData) => {
    try {
      const response = await api.post('/tickets', ticketData);
      return response.data;
    } catch (error) {
      if (!error.response) {
        const networkError = new Error('Network error. Please check your connection and try again.');
        networkError.response = {
          data: { message: 'Network error. Please check your connection and try again.' }
        };
        throw networkError;
      }
      throw error;
    }
  },

  getEmployeeTickets: async () => {
    try {
      const response = await api.get('/tickets/my-tickets');
      return response.data;
    } catch (error) {
      if (!error.response) {
        const networkError = new Error('Network error. Please check your connection and try again.');
        networkError.response = {
          data: { message: 'Network error. Please check your connection and try again.' }
        };
        throw networkError;
      }
      throw error;
    }
  },

  // Health check to test backend connectivity
  healthCheck: async () => {
    try {
      await api.get('/health');
      return true;
    } catch (error) {
      return false;
    }
  },

  // Get employee ticket history
  getEmployeeTicketHistory: async () => {
    try {
      const response = await api.get('/tickets/employee/history');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching employee ticket history:', error);
      return {
        success: false,
        message: 'Failed to fetch ticket history'
      };
    }
  },

  // Get admin ticket history
  getAdminTicketHistory: async () => {
    try {
      const response = await api.get('/tickets/admin/history');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Error fetching admin ticket history:', error);
      return {
        success: false,
        message: 'Failed to fetch ticket history'
      };
    }
  }
};

export default authService;
