import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const InsightCard = ({ title, children, delay = 0, className = '' }) => {
  const { isDark } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`
        group relative overflow-hidden rounded-2xl border backdrop-blur-2xl
        transition-all duration-300
        ${isDark 
          ? 'bg-gradient-to-br from-dark-card/80 to-dark-cardLight/60 border-dark-borderLight hover:border-dark-borderLight shadow-glass' 
          : 'bg-gradient-to-br from-light-card/90 to-light-cardLight/70 border-light-border hover:border-light-borderLight shadow-glass-light'
        }
        ${className}
      `}
    >
      <div className="relative p-6">
        <motion.h2
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + 0.1 }}
          className={`
            text-2xl font-bold mb-6 bg-gradient-to-r bg-clip-text text-transparent
            ${isDark 
              ? 'from-white to-gray-400' 
              : 'from-gray-900 to-gray-600'
            }
          `}
        >
          {title}
        </motion.h2>
        {children}
      </div>

      <div className={`
        absolute top-0 left-0 w-1 h-full bg-gradient-to-b opacity-0 group-hover:opacity-100 transition-opacity duration-500
        ${isDark 
          ? 'from-accent-teal via-accent-blue to-accent-purple' 
          : 'from-accent-blue via-accent-purple to-accent-teal'
        }
      `} />
    </motion.div>
  );
};

export default InsightCard;
