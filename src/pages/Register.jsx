import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock } from 'lucide-react';
import BackgroundLayer from '../components/BackgroundLayer';
import AuthCard from '../components/AuthCard';

const Register = () => {
  const { signup, loginWithGoogle } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setError('');
    setLoading(true);

    try {
      await signup(email, password);
      navigate('/onboarding');
    } catch (err) {
      setError('Failed to create account. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError('');
    setLoading(true);

    try {
      await loginWithGoogle();
      navigate('/onboarding');
    } catch (err) {
      setError('Failed to sign up with Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <BackgroundLayer />
      <AuthCard title="Create Account" subtitle="Start your journey to better sleep">
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm"
        >
          {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={`
              w-full px-4 py-3 rounded-xl border backdrop-blur-sm transition-all
              ${isDark 
                ? 'bg-dark-bg/50 border-dark-border text-white focus:border-accent-teal' 
                : 'bg-white/50 border-light-border text-gray-900 focus:border-accent-blue'
              }
              focus:outline-none focus:ring-2 ${isDark ? 'focus:ring-accent-teal/20' : 'focus:ring-accent-blue/20'}
            `}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={`
              w-full px-4 py-3 rounded-xl border backdrop-blur-sm transition-all
              ${isDark 
                ? 'bg-dark-bg/50 border-dark-border text-white focus:border-accent-teal' 
                : 'bg-white/50 border-light-border text-gray-900 focus:border-accent-blue'
              }
              focus:outline-none focus:ring-2 ${isDark ? 'focus:ring-accent-teal/20' : 'focus:ring-accent-blue/20'}
            `}
            placeholder="Minimum 6 characters"
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Confirm Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className={`
              w-full px-4 py-3 rounded-xl border backdrop-blur-sm transition-all
              ${isDark 
                ? 'bg-dark-bg/50 border-dark-border text-white focus:border-accent-teal' 
                : 'bg-white/50 border-light-border text-gray-900 focus:border-accent-blue'
              }
              focus:outline-none focus:ring-2 ${isDark ? 'focus:ring-accent-teal/20' : 'focus:ring-accent-blue/20'}
            `}
            placeholder="Re-enter your password"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className={`
            w-full py-3 rounded-xl font-medium transition-all
            ${isDark 
              ? 'bg-accent-teal hover:bg-accent-teal/80 text-white' 
              : 'bg-accent-blue hover:bg-accent-blue/80 text-white'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </motion.button>
      </form>

      <div className="relative my-6">
        <div className={`absolute inset-0 flex items-center ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
          <div className="w-full border-t border-current"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className={`px-2 ${isDark ? 'bg-dark-card text-gray-400' : 'bg-light-card text-gray-600'}`}>
            Or continue with
          </span>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleGoogleSignup}
        disabled={loading}
        className={`
          w-full py-3 rounded-xl font-medium flex items-center justify-center gap-3 transition-all border
          ${isDark 
            ? 'bg-dark-bg/50 border-dark-border text-white hover:bg-dark-bg' 
            : 'bg-white/50 border-light-border text-gray-900 hover:bg-white'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Sign up with Google
      </motion.button>

      <p className={`text-center mt-6 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        Already have an account?{' '}
        <Link
          to="/login"
          className={`font-medium ${isDark ? 'text-accent-teal hover:text-accent-teal/80' : 'text-accent-blue hover:text-accent-blue/80'}`}
        >
          Sign In
        </Link>
      </p>
    </AuthCard>
    </>
  );
};

export default Register;
