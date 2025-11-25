import { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../firebase/firebaseConfig';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  const signup = async (email, password) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const profile = {
      email: result.user.email,
      createdAt: new Date().toISOString(),
      onboardingComplete: false
    };
    try {
      await setDoc(doc(db, 'users', result.user.uid), profile);
    } catch (error) {
      console.warn('⚠️ Error saving user profile (offline mode):', error.message);
    }
    // Always cache profile for offline access
    localStorage.setItem(`userProfile_${result.user.uid}`, JSON.stringify(profile));
    return result;
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    try {
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      
      if (!userDoc.exists()) {
        const profile = {
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
          createdAt: new Date().toISOString(),
          onboardingComplete: false
        };
        await setDoc(doc(db, 'users', result.user.uid), profile);
        // Cache profile
        localStorage.setItem(`userProfile_${result.user.uid}`, JSON.stringify(profile));
      }
    } catch (error) {
      console.warn('⚠️ Error checking/saving user profile (offline mode):', error.message);
      // Try to load from cache
      const cached = localStorage.getItem(`userProfile_${result.user.uid}`);
      if (!cached) {
        // Cache basic profile for offline access
        const profile = {
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
          createdAt: new Date().toISOString(),
          onboardingComplete: false
        };
        localStorage.setItem(`userProfile_${result.user.uid}`, JSON.stringify(profile));
      }
    }
    return result;
  };

  const logout = () => {
    return signOut(auth);
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const fetchUserProfile = async (uid) => {
    console.log('🔍 Fetching user profile for:', uid);
    try {
      // Try to get from Firestore (works offline with persistence)
      const userDocRef = doc(db, 'users', uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const profile = userDoc.data();
        console.log('✅ User profile loaded:', profile);
        console.log('📋 Onboarding complete?', profile.onboardingComplete);
        setUserProfile(profile);
        // Cache to localStorage for additional fallback
        localStorage.setItem(`userProfile_${uid}`, JSON.stringify(profile));
        return profile;
      } else {
        console.log('⚠️ User document does not exist!');
        setUserProfile(null);
        return null;
      }
    } catch (error) {
      console.warn('⚠️ Error fetching user profile (offline mode):', error.message);
      // Try to load from localStorage as fallback
      const cachedProfile = localStorage.getItem(`userProfile_${uid}`);
      if (cachedProfile) {
        try {
          const profile = JSON.parse(cachedProfile);
          console.log('✅ Loaded user profile from localStorage cache');
          setUserProfile(profile);
          return profile;
        } catch (e) {
          console.warn('Failed to parse cached profile');
          setUserProfile(null);
          return null;
        }
      } else {
        setUserProfile(null);
        return null;
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('🔐 Auth state changed:', user ? user.email : 'No user');
      setCurrentUser(user);
      if (user) {
        await fetchUserProfile(user.uid);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    signup,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
    fetchUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
