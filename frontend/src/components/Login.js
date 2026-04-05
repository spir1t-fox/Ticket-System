import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import firebaseAuthService from '../services/firebaseAuthService';
import authService from '../services/authService';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [view, setView] = useState('role-selection'); // 'role-selection', 'login', 'create-user'
  const [selectedRole, setSelectedRole] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    role: 'USER'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { setUser } = useAuth();

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setView('login');
    setError('');
    setSuccess('');
    setFormData({ username: '', email: '', fullName: '', password: '', role: 'USER' });
  };

  const handleCreateUser = () => {
    setView('create-user');
    setError('');
    setSuccess('');
    setFormData({ username: '', email: '', fullName: '', password: '', role: 'USER' });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) {
      setError('');
    }
    if (success) {
      setSuccess('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!formData.username || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // First authenticate with Firebase
      console.log('Attempting Firebase login for:', formData.username);
      const firebaseResult = await firebaseAuthService.login(formData.username, formData.password);
      
      if (firebaseResult.success) {
        console.log('Firebase login successful, user data:', firebaseResult.user);
        
        // Create user in backend if they don't exist
        try {
          const backendResult = await authService.firebaseLogin(
            firebaseResult.user.email, 
            formData.password, 
            selectedRole === 'admin' ? 'ADMIN' : 'USER'
          );
          
          console.log('Backend response:', backendResult);
          
          if (backendResult.success) {
            console.log('Backend authentication successful, redirecting to dashboard');
            
            // Store user data in localStorage before navigation
            localStorage.setItem('user', JSON.stringify(backendResult.user));
            
            // Update auth context with user data
            setUser(backendResult.user);
            
            // Navigate immediately based on role - ensure user is set first
            const userRole = backendResult.user.role;
            setTimeout(() => {
              if (userRole === 'ADMIN') {
                console.log('Redirecting admin to /admin-dashboard');
                navigate('/admin-dashboard');
              } else {
                console.log('Redirecting employee to /employee-dashboard');
                navigate('/employee-dashboard');
              }
            }, 100);
          } else {
            console.error('Backend sync failed:', backendResult.error);
            setError(backendResult.error || 'Backend authentication failed');
          }
        } catch (backendError) {
          console.warn('Backend sync failed:', backendError);
          
          // If user doesn't exist in backend, create them
          if (backendError.response?.status === 401 || backendError.response?.status === 404) {
            console.log('User not found in backend, creating user...');
            
            try {
              const createUserResult = await authService.createEmployee({
                fullName: firebaseResult.user.name || formData.username,
                email: firebaseResult.user.email,
                password: formData.password,
                createdBy: 'system'
              });
              
              console.log('User created in backend:', createUserResult);
              
              if (createUserResult.success) {
                // Store user data in localStorage
                localStorage.setItem('user', JSON.stringify(createUserResult.data));
                setUser(createUserResult.data);
                const userRole = createUserResult.data.role;
                setTimeout(() => {
                  if (userRole === 'ADMIN') {
                    navigate('/admin-dashboard');
                  } else {
                    navigate('/employee-dashboard');
                  }
                }, 100);
              } else {
                setError('Failed to create user account in backend');
              }
            } catch (createError) {
              console.error('Failed to create user in backend:', createError);
              setError('Failed to create user account. Please contact administrator.');
            }
          } else {
            // Fallback: Navigate with Firebase auth only
            console.log('Fallback: Using Firebase auth only');
            
            // Store Firebase user data in localStorage
            const firebaseUserWithRole = {
              ...firebaseResult.user,
              role: selectedRole === 'admin' ? 'ADMIN' : 'USER'
            };
            localStorage.setItem('user', JSON.stringify(firebaseUserWithRole));
            setUser(firebaseUserWithRole);
            
            const userRole = firebaseUserWithRole.role;
            setTimeout(() => {
              if (userRole === 'ADMIN') {
                navigate('/admin-dashboard');
              } else {
                navigate('/employee-dashboard');
              }
            }, 100);
          }
        }
      } else {
        console.error('Firebase login failed:', firebaseResult.error);
        setError(firebaseResult.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login process error:', error);
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Create user in Firebase
      console.log('Creating Firebase user for:', formData.email, 'role:', formData.role);
      const firebaseResult = await firebaseAuthService.signup(
        formData.fullName,
        formData.email,
        formData.password,
        formData.role
      );
      
      if (firebaseResult.success) {
        console.log('Firebase user created successfully:', firebaseResult.user);
        
        // Get current admin user (assuming they're logged in)
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const adminUid = currentUser.uid || 'admin';
        
        // Create employee record in backend
        try {
          console.log('Creating backend employee record...');
          const backendResult = await authService.createEmployee({
            fullName: formData.fullName,
            email: formData.email,
            password: formData.password, // For Firebase user creation
            createdBy: adminUid
          });
          
          if (backendResult.success) {
            console.log('Backend employee record created successfully');
            setSuccess('Employee account created successfully in Firebase and Backend! Please login with your credentials.');
          } else {
            console.warn('Backend employee creation failed:', backendResult.error);
            setSuccess('Employee account created successfully in Firebase! Please login with your credentials.');
          }
        } catch (backendError) {
          console.warn('Backend employee creation failed, but Firebase creation succeeded:', backendError);
          setSuccess('Employee account created successfully in Firebase! Please login with your credentials.');
        }
        
        setTimeout(() => {
          setView('login');
          setFormData({ username: '', email: '', fullName: '', password: '', role: 'USER' });
        }, 2000);
      } else {
        console.error('Firebase user creation failed:', firebaseResult.error);
        setError(firebaseResult.error || 'Failed to create account');
      }
    } catch (error) {
      console.error('Account creation process error:', error);
      setError('Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setView('role-selection');
    setError('');
    setSuccess('');
    setFormData({ username: '', email: '', fullName: '', password: '', role: 'USER' });
  };

  if (loading && view === 'role-selection') {
    return (
      <div className="login-container">
        <div className="login-content">
          <div className="loading">
            <div className="spinner"></div>
            <p>Authenticating...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-content">
        <h1 className="login-title">FlowDesk Login</h1>
        
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        {/* Role Selection */}
        {view === 'role-selection' && (
          <div className="role-selection">
            <div className="role-cards">
              <div 
                className={`role-card ${selectedRole === 'user' ? 'active' : ''}`}
                onClick={() => handleRoleSelect('user')}
              >
                <div className="role-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                </div>
                <h3>User</h3>
              </div>
              
              <div 
                className={`role-card ${selectedRole === 'admin' ? 'active' : ''}`}
                onClick={() => handleRoleSelect('admin')}
              >
                <div className="role-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
                  </svg>
                </div>
                <h3>Admin</h3>
              </div>
            </div>
            
            <div className="create-user-link">
              <button 
                type="button" 
                className="link-button"
                onClick={handleCreateUser}
              >
                Create a new user
              </button>
            </div>
          </div>
        )}

        {/* Login Form */}
        {view === 'login' && (
          <div className="login-form">
            <div className="form-header">
              <h2>{selectedRole === 'admin' ? 'Admin Login' : 'User Login'}</h2>
              <button 
                className="back-btn"
                onClick={handleCancel}
              >
                ← Back
              </button>
            </div>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="username">
                   Email *
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  placeholder="Enter your username or email"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password *
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password"
                  disabled={loading}
                />
              </div>

              <div className="form-buttons">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="loading">
                      <div className="spinner"></div>
                    </div>
                  ) : (
                    'Login'
                  )}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>

           
          </div>
        )}

        {/* Create User Form */}
        {view === 'create-user' && (
          <div className="login-form">
            <div className="form-header">
              <h2>Create New User</h2>
              <button 
                className="back-btn"
                onClick={handleCancel}
              >
                ← Back
              </button>
            </div>

            <form onSubmit={handleCreateAccount}>
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">
                  Full Name *
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  Email *
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email address"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password *
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter password (min 6 characters)"
                  disabled={loading}
                />
              </div>

              

              <div className="form-buttons">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="loading">
                      <div className="spinner"></div>
                    </div>
                  ) : (
                    'Create Account'
                  )}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;