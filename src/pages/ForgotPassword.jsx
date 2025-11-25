import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AuthCard from '../components/AuthCard';
import BackgroundLayer from '../components/BackgroundLayer';

const ForgotPassword = () => {
  const { resetPassword } = useAuth();
  const { isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await resetPassword(email);
      setSuccess('Password reset email sent! Check your inbox.');
      setEmail('');
    } catch (err) {
      setError('Failed to send reset email. Please check your email address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <BackgroundLayer />
      <AuthCard 
        title="Reset Password" 
        subtitle="Enter your email to receive a password reset link"
      >
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm"
        >
          {error}
        </motion.div>
      )}

      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-lg bg-green-500/20 border border-green-500/50 text-green-400 text-sm"
        >
          {success}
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
          {loading ? 'Sending...' : 'Send Reset Link'}
        </motion.button>
      </form>

      <div className="text-center mt-6">
        <Link
          to="/login"
          className={`text-sm ${isDark ? 'text-accent-teal hover:text-accent-teal/80' : 'text-accent-blue hover:text-accent-blue/80'}`}
        >
          ← Back to Sign In
        </Link>
      </div>
    </AuthCard>
    </>
  );
};

export default ForgotPassword;
