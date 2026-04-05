import { firebaseCreateUser, firebaseSignIn, getCurrentFirebaseUser } from '../firebase';

const firebaseAuthService = {
  login: async (email, password) => {
    console.log('Starting Firebase login for:', email);
    
    try {
      const result = await firebaseSignIn(email, password);
      console.log('Firebase login result:', result);
      
      if (result.success) {
        // Store user session in localStorage
        localStorage.setItem('token', result.user.uid);
        localStorage.setItem('user', JSON.stringify(result.user));
        console.log('User session stored:', result.user);
      }
      
      return result;
    } catch (error) {
      console.error('Firebase login error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      // Return error in consistent format
      return { 
        success: false, 
        error: error.message || 'Login failed',
        code: error.code
      };
    }
  },

  signup: async (name, email, password, role = 'USER') => {
    console.log('Starting Firebase signup for:', email, 'role:', role);
    
    try {
      const result = await firebaseCreateUser(email, password, name, role);
      console.log('Firebase signup result:', result);
      
      if (result.success) {
        console.log('User created successfully in Firebase:', result.user);
      }
      
      return result;
    } catch (error) {
      console.error('Firebase signup error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      return { 
        success: false, 
        error: error.message || 'Failed to create account',
        code: error.code
      };
    }
  },

  logout: async () => {
    console.log('Starting Firebase logout');
    
    try {
      // Firebase will automatically handle logout when we clear session
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      console.log('User session cleared');
    } catch (error) {
      console.warn('Logout error:', error);
    }
  },

  getCurrentUser: async () => {
    const storedUser = localStorage.getItem('user');
    
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        console.log('Retrieved stored user:', user);
        return {
          data: user
        };
      } catch (parseError) {
        console.error('Error parsing stored user:', parseError);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw new Error('Invalid user session data');
      }
    } else {
      try {
        const user = getCurrentFirebaseUser();
        
        if (user) {
          return {
            data: {
              uid: user.uid,
              email: user.email,
              name: user.displayName || 'User',
              role: 'USER' // Default role, should be fetched from Firestore
            }
          };
        }
        
        throw new Error('No authenticated user found');
      } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw error;
      }
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token') && !!localStorage.getItem('user');
  }
};

export default firebaseAuthService;
