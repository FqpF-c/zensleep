import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const BackgroundLayer = ({ backgroundImage = null }) => {
  const { isDark } = useTheme();

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {backgroundImage && (
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
      )}

      <div className={`
        absolute inset-0
        ${isDark 
          ? 'bg-gradient-to-br from-dark-bg via-dark-bg to-dark-card' 
          : 'bg-gradient-to-br from-light-bg via-light-cardLight to-light-card'
        }
      `} />

      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={`
          absolute top-1/4 -left-1/4 w-96 h-96 rounded-full blur-3xl
          ${isDark 
            ? 'bg-accent-teal/20' 
            : 'bg-accent-blue/20'
          }
        `}
      />

      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2
        }}
        className={`
          absolute bottom-1/4 -right-1/4 w-96 h-96 rounded-full blur-3xl
          ${isDark 
            ? 'bg-accent-blue/20' 
            : 'bg-accent-purple/20'
          }
        `}
      />

      <div className={`
        absolute inset-0 backdrop-blur-3xl
        ${isDark ? 'bg-dark-bg/50' : 'bg-light-bg/50'}
      `} />
    </div>
  );
};

export default BackgroundLayer;
