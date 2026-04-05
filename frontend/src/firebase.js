import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

// Firebase configuration - Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyD8yc7b0oSpOk1Z3zP0hc2BEaCBEUYL7wE",
  authDomain: "ticketingsystem-1204c.firebaseapp.com",
  projectId: "ticketingsystem-1204c",
  storageBucket: "ticketingsystem-1204c.firebasestorage.app",
  messagingSenderId: "750740523797",
  appId: "1:750740523797:web:e9a6655c48058acd76f71c"
};

// Initialize Firebase
console.log('Initializing Firebase with config:', firebaseConfig);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

console.log('Firebase app initialized:', app);
console.log('Firebase auth initialized:', auth);
console.log('Firebase db initialized:', db);

export { auth, db };

// Firebase functions
export const firebaseCreateUser = async (email, password, name, role = 'USER') => {
  try {
    // Create user with Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Store user details in Firestore
    const userDoc = {
      uid: user.uid,
      name: name,
      email: email,
      role: role.toUpperCase(),
      createdAt: serverTimestamp()
    };

    await setDoc(doc(db, 'users', user.uid), userDoc);
    
    return { success: true, user: { uid: user.uid, email, name, role } };
  } catch (error) {
    let errorMessage = 'Failed to create account';
    
    switch (error.code) {
      case 'auth/email-already-in-use':
        errorMessage = 'Email already exists. Please use a different email.';
        break;
      case 'auth/weak-password':
        errorMessage = 'Password is too weak. Please choose a stronger password.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      case 'auth/network-request-failed':
        errorMessage = 'Network error. Please check your connection.';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Too many requests. Please try again later.';
        break;
      default:
        errorMessage = error.message || 'Failed to create account';
    }
    
    return { success: false, error: errorMessage };
  }
};

export const firebaseSignIn = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Get user details from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      return { 
        success: true, 
        user: {
          uid: user.uid,
          email: user.email,
          name: userData.name,
          role: userData.role
        }
      };
    } else {
      return { success: false, error: 'User data not found' };
    }
  } catch (error) {
    let errorMessage = 'Failed to sign in';
    
    switch (error.code) {
      case 'auth/user-not-found':
        errorMessage = 'User not found. Please check your credentials.';
        break;
      case 'auth/wrong-password':
        errorMessage = 'Incorrect password.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      case 'auth/user-disabled':
        errorMessage = 'Account has been disabled.';
        break;
      case 'auth/network-request-failed':
        errorMessage = 'Network error. Please check your connection.';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Too many requests. Please try again later.';
        break;
      default:
        errorMessage = error.message || 'Failed to sign in';
    }
    
    return { success: false, error: errorMessage };
  }
};

export const getCurrentFirebaseUser = () => {
  return new Promise((resolve, reject) => {
    const unsubscribe = auth.onAuthStateChanged(
      (user) => {
        unsubscribe();
        resolve(user);
      },
      (error) => {
        unsubscribe();
        reject(error);
      }
    );
  });
};

// Function to get real Firebase config from environment
export const getFirebaseConfig = () => {
  // You can override this with environment variables
  return {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyDemoKeyForTestingPurposesOnly",
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "flowdesk-ticketing.firebaseapp.com",
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "flowdesk-ticketing",
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "flowdesk-ticketing.appspot.com",
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "123456789",
    appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:123456789:web:abcdef123456"
  };
};
