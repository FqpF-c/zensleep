import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const DashboardCard = ({ title, value, trend, icon, color = 'teal', delay = 0 }) => {
  const { isDark } = useTheme();

  const colorClasses = {
    teal: {
      text: isDark ? 'text-accent-teal' : 'text-accent-teal',
      glow: 'shadow-glow-teal',
      gradient: 'from-accent-teal/20 to-accent-teal/5'
    },
    blue: {
      text: isDark ? 'text-accent-blue' : 'text-accent-blue',
      glow: 'shadow-glow-blue',
      gradient: 'from-accent-blue/20 to-accent-blue/5'
    },
    purple: {
      text: isDark ? 'text-accent-purple' : 'text-accent-purple',
      glow: 'shadow-glow-blue',
      gradient: 'from-accent-purple/20 to-accent-purple/5'
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, scale: 1.02 }}
      className={`
        group relative overflow-hidden rounded-2xl border backdrop-blur-2xl
        transition-all duration-300
        ${isDark 
          ? 'bg-gradient-to-br from-dark-card/80 to-dark-cardLight/60 border-dark-borderLight hover:border-accent-teal/50 shadow-glass' 
          : 'bg-gradient-to-br from-light-card/90 to-light-cardLight/70 border-light-border hover:border-accent-blue/50 shadow-glass-light'
        }
      `}
    >
      <div className={`
        absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500
        ${colorClasses[color].gradient}
      `} />
      
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`
            p-3 rounded-xl backdrop-blur-xl transition-all duration-300
            ${isDark ? 'bg-dark-bg/50' : 'bg-light-bg/50'}
            group-hover:${colorClasses[color].glow}
          `}>
            {icon}
          </div>
          {trend && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + 0.2 }}
              className={`
                text-sm font-semibold px-3 py-1 rounded-full backdrop-blur-xl
                ${colorClasses[color].text}
                ${isDark ? 'bg-dark-bg/30' : 'bg-light-bg/30'}
              `}
            >
              {trend}
            </motion.span>
          )}
        </div>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.1 }}
          className={`text-sm font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
        >
          {title}
        </motion.p>
        
        <motion.h3
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: delay + 0.2, type: 'spring', stiffness: 200 }}
          className={`text-4xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}
        >
          {value}
        </motion.h3>
      </div>

      <div className={`
        absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500
        ${isDark 
          ? 'from-accent-teal via-accent-blue to-accent-purple' 
          : 'from-accent-blue via-accent-purple to-accent-teal'
        }
      `} />
    </motion.div>
  );
};

export default DashboardCard;
