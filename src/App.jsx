import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SleepTrackingProvider } from './context/SleepTrackingContext';
import Sidebar from './components/Sidebar';
import SleepTrackingIndicator from './components/SleepTrackingIndicator';
import GoodSleepModePopup from './components/GoodSleepModePopup';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import UserData from './pages/UserData';
import LogsPage from './pages/LogsPage';
import SettingsPage from './pages/SettingsPage';
import RelaxMode from './pages/RelaxMode';
import BandDemo from './pages/BandDemo';

const PrivateRoute = ({ children }) => {
  const { currentUser, userProfile } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" />;
  }
  
  // If user is logged in but hasn't completed onboarding, redirect to onboarding
  if (userProfile && !userProfile.onboardingComplete) {
    return <Navigate to="/onboarding" />;
  }
  
  return children;
};

const OnboardingOnlyRoute = ({ children }) => {
  const { currentUser, userProfile } = useAuth();
  
  console.log('🎯 OnboardingOnlyRoute check:', { 
    hasUser: !!currentUser, 
    hasProfile: !!userProfile,
    onboardingComplete: userProfile?.onboardingComplete 
  });
  
  if (!currentUser) {
    console.log('❌ No user, redirecting to login');
    return <Navigate to="/login" />;
  }
  
  // If already completed onboarding, go to home
  if (userProfile && userProfile.onboardingComplete) {
    console.log('✅ Onboarding complete, redirecting to home');
    return <Navigate to="/" />;
  }
  
  console.log('📝 Showing onboarding form');
  return children;
};

const OnboardingRoute = ({ children }) => {
  const { currentUser, userProfile } = useAuth();
  
  console.log('🛡️ OnboardingRoute check:', { 
    hasUser: !!currentUser, 
    hasProfile: !!userProfile,
    onboardingComplete: userProfile?.onboardingComplete 
  });
  
  if (!currentUser) {
    console.log('❌ No user, redirecting to login');
    return <Navigate to="/login" />;
  }
  
  if (userProfile && !userProfile.onboardingComplete) {
    console.log('⚠️ Onboarding not complete, redirecting to onboarding');
    return <Navigate to="/onboarding" />;
  }
  
  console.log('✅ Access granted to protected route');
  return children;
};

const AuthRoute = ({ children }) => {
  const { currentUser, userProfile } = useAuth();
  
  if (currentUser) {
    if (userProfile && !userProfile.onboardingComplete) {
      return <Navigate to="/onboarding" />;
    }
    return <Navigate to="/" />;
  }
  
  return children;
};

function AppRoutes() {
  const location = useLocation();
  const { currentUser } = useAuth();
  
  // Show sidebar only for authenticated users on app pages
  const showSidebar = currentUser && !['/login', '/register', '/forgot-password', '/onboarding'].includes(location.pathname);
  
  return (
    <>
      {showSidebar && <Sidebar />}
      <SleepTrackingIndicator />
      <GoodSleepModePopup />
      
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
          <Route path="/register" element={<AuthRoute><Register /></AuthRoute>} />
          <Route path="/forgot-password" element={<AuthRoute><ForgotPassword /></AuthRoute>} />
          
          <Route path="/onboarding" element={<OnboardingOnlyRoute><Onboarding /></OnboardingOnlyRoute>} />
          
          <Route path="/" element={<OnboardingRoute><Home /></OnboardingRoute>} />
          <Route path="/dashboard" element={<OnboardingRoute><Dashboard /></OnboardingRoute>} />
          <Route path="/user-data" element={<OnboardingRoute><UserData /></OnboardingRoute>} />
          <Route path="/logs" element={<OnboardingRoute><LogsPage /></OnboardingRoute>} />
          <Route path="/settings" element={<OnboardingRoute><SettingsPage /></OnboardingRoute>} />
          <Route path="/relax" element={<OnboardingRoute><RelaxMode /></OnboardingRoute>} />
          <Route path="/band" element={<OnboardingRoute><BandDemo /></OnboardingRoute>} />
          <Route path="/band-demo" element={<OnboardingRoute><BandDemo /></OnboardingRoute>} />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <SleepTrackingProvider>
            <AppRoutes />
          </SleepTrackingProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
