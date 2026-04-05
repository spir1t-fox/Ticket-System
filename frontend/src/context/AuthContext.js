import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendAvailable, setBackendAvailable] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      // First set user from localStorage if available
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          setUser(user);
          console.log('User loaded from localStorage:', user);
        } catch (parseError) {
          console.error('Error parsing stored user:', parseError);
          localStorage.removeItem('user');
        }
      }
      
      if (token) {
        try {
          // Test backend connectivity and validate token
          const response = await authService.getCurrentUser();
          setUser(response.data);
        } catch (error) {
          console.warn('Auth initialization failed:', error.message);
          localStorage.removeItem('token');
          setBackendAvailable(false);
        }
      }
      
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const { token, user } = response.data;
      
      localStorage.setItem('token', token);
      setUser(user);
      setBackendAvailable(true);
      
      return { success: true };
    } catch (error) {
      // Handle different error types gracefully
      if (!error.response) {
        setBackendAvailable(false);
        return { 
          success: false, 
          error: 'Unable to connect to server. Please check your internet connection and try again.' 
        };
      }
      
      setBackendAvailable(true);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed. Please try again.' 
      };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.warn('Logout request failed:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('token');
    }
  };

  const retryConnection = async () => {
    try {
      const isHealthy = await authService.healthCheck();
      setBackendAvailable(isHealthy);
      return isHealthy;
    } catch (error) {
      setBackendAvailable(false);
      return false;
    }
  };

  const value = {
    user,
    setUser,
    login,
    logout,
    loading,
    backendAvailable,
    retryConnection
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};