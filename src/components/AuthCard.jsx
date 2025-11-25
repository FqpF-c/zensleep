import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const AuthCard = ({ children, title, subtitle }) => {
  const { isDark } = useTheme();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`
          relative w-full max-w-md backdrop-blur-2xl rounded-3xl p-10 border z-10
          ${isDark 
            ? 'bg-gradient-to-br from-dark-card/90 to-dark-cardLight/70 border-dark-borderLight shadow-glass' 
            : 'bg-gradient-to-br from-light-card/95 to-light-cardLight/80 border-light-border shadow-glass-light'
          }
        `}
      >
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className={`
              w-20 h-20 rounded-2xl flex items-center justify-center
              ${isDark 
                ? 'bg-gradient-to-br from-accent-teal to-accent-blue shadow-glow-teal' 
                : 'bg-gradient-to-br from-accent-blue to-accent-purple shadow-glow-blue'
              }
            `}
          >
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-8 mt-6"
        >
          <h1 className={`
            text-4xl font-bold mb-3 tracking-tight
            ${isDark ? 'text-white' : 'text-gray-900'}
          `}>
            {title}
          </h1>
          {subtitle && (
            <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {subtitle}
            </p>
          )}
        </motion.div>
        
        {children}
      </motion.div>
    </div>
  );
};

export default AuthCard;
