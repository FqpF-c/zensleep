import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
      className="fixed bottom-8 right-8 z-50"
    >
      <motion.button
        whileHover={{ scale: 1.15, rotate: 180 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleTheme}
        className={`
          relative w-16 h-16 rounded-2xl backdrop-blur-2xl border transition-all duration-300
          ${isDark 
            ? 'bg-gradient-to-br from-dark-card/90 to-dark-cardLight/70 border-dark-borderLight shadow-glass hover:shadow-glow-teal' 
            : 'bg-gradient-to-br from-light-card/95 to-light-cardLight/80 border-light-border shadow-glass-light hover:shadow-glow-blue'
          }
        `}
        aria-label="Toggle theme"
      >
        <motion.div
          animate={{ 
            rotate: isDark ? 0 : 180,
            scale: isDark ? 1 : 1.1
          }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {isDark ? (
            <motion.svg
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-8 h-8 text-accent-teal"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </motion.svg>
          ) : (
            <motion.svg
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-8 h-8 text-accent-blue"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                clipRule="evenodd"
              />
            </motion.svg>
          )}
        </motion.div>
      </motion.button>
    </motion.div>
  );
};

export default ThemeToggle;
