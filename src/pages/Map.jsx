import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import BackgroundLayer from '../components/BackgroundLayer';

const Map = () => {
  const { isDark } = useTheme();

  return (
    <div className="min-h-screen relative">
      <BackgroundLayer />
      <Navbar />
      
      <div className="container mx-auto px-6 pt-32 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12"
        >
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`text-5xl font-bold mb-3 tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}
          >
            Your Sleep Journey Map
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
          >
            Visualize your progress and milestones
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={`
            group backdrop-blur-2xl rounded-2xl border overflow-hidden transition-all duration-300
            ${isDark 
              ? 'bg-gradient-to-br from-dark-card/80 to-dark-cardLight/60 border-dark-borderLight shadow-glass' 
              : 'bg-gradient-to-br from-light-card/90 to-light-cardLight/70 border-light-border shadow-glass-light'
            }
          `}
        >
          <div className="relative h-[600px] flex items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.2, 0.5, 0.2]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className={`
                  w-80 h-80 rounded-full
                  ${isDark 
                    ? 'bg-gradient-to-r from-accent-teal/30 to-accent-blue/30' 
                    : 'bg-gradient-to-r from-accent-blue/30 to-accent-purple/30'
                  }
                  blur-3xl
                `}
              />
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1
                }}
                className={`
                  absolute w-64 h-64 rounded-full
                  ${isDark 
                    ? 'bg-gradient-to-r from-accent-purple/20 to-accent-teal/20' 
                    : 'bg-gradient-to-r from-accent-purple/20 to-accent-blue/20'
                  }
                  blur-3xl
                `}
              />
            </div>

            <div className="relative z-10 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6, type: "spring", stiffness: 150 }}
                className={`
                  relative w-40 h-40 mx-auto mb-8 rounded-full flex items-center justify-center
                  border-4 backdrop-blur-2xl shadow-2xl
                  ${isDark 
                    ? 'bg-gradient-to-br from-dark-card/90 to-dark-cardLight/70 border-accent-teal shadow-glow-teal' 
                    : 'bg-gradient-to-br from-light-card/95 to-light-cardLight/80 border-accent-blue shadow-glow-blue'
                  }
                `}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 border-dashed opacity-20"
                  style={{ borderColor: isDark ? '#14b8a6' : '#3b82f6' }}
                />
                <div className="relative">
                  <svg className={`w-16 h-16 mx-auto mb-2 ${isDark ? 'text-accent-teal' : 'text-accent-blue'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p className={`text-sm font-semibold ${isDark ? 'text-accent-teal' : 'text-accent-blue'}`}>Start</p>
                </div>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className={`text-3xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}
              >
                Journey Starting Point
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className={`max-w-lg mx-auto text-lg leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
              >
                Your personalized sleep improvement map will dynamically grow as you log sleep data 
                and achieve milestones. Each node represents progress in your journey to better rest.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                className="mt-10 flex items-center justify-center gap-8"
              >
                <MapLegendItem isDark={isDark} color="teal" label="Current Position" />
                <MapLegendItem isDark={isDark} color="blue" label="Unlocked Milestone" />
                <MapLegendItem isDark={isDark} color="purple" label="Future Goal" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard 
            isDark={isDark}
            title="Dynamic Growth"
            description="Map expands based on your logged sleep data and improvements"
            delay={1.4}
          />
          <InfoCard 
            isDark={isDark}
            title="Milestone Tracking"
            description="Unlock achievements as you reach sleep quality targets"
            delay={1.5}
          />
          <InfoCard 
            isDark={isDark}
            title="Visual Progress"
            description="See your sleep journey unfold in an intuitive visual format"
            delay={1.6}
          />
        </div>
      </div>
    </div>
  );
};

const MapLegendItem = ({ isDark, color, label }) => (
  <motion.div 
    whileHover={{ scale: 1.05 }}
    className="flex items-center gap-3"
  >
    <motion.div 
      animate={{ 
        boxShadow: color === 'teal' 
          ? ['0 0 0px rgba(20, 184, 166, 0.5)', '0 0 10px rgba(20, 184, 166, 0.8)', '0 0 0px rgba(20, 184, 166, 0.5)']
          : color === 'blue'
          ? ['0 0 0px rgba(59, 130, 246, 0.5)', '0 0 10px rgba(59, 130, 246, 0.8)', '0 0 0px rgba(59, 130, 246, 0.5)']
          : ['0 0 0px rgba(139, 92, 246, 0.5)', '0 0 10px rgba(139, 92, 246, 0.8)', '0 0 0px rgba(139, 92, 246, 0.5)']
      }}
      transition={{ duration: 2, repeat: Infinity }}
      className={`
        w-5 h-5 rounded-full
        ${color === 'teal' ? 'bg-accent-teal' : 
          color === 'blue' ? 'bg-accent-blue' : 'bg-accent-purple'}
      `} 
    />
    <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
      {label}
    </span>
  </motion.div>
);

const InfoCard = ({ isDark, title, description, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -4, scale: 1.02 }}
    className={`
      group backdrop-blur-2xl rounded-2xl p-6 border transition-all duration-300
      ${isDark 
        ? 'bg-gradient-to-br from-dark-card/80 to-dark-cardLight/60 border-dark-borderLight hover:border-accent-teal/50 shadow-glass' 
        : 'bg-gradient-to-br from-light-card/90 to-light-cardLight/70 border-light-border hover:border-accent-blue/50 shadow-glass-light'
      }
    `}
  >
    <h3 className={`text-lg font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      {title}
    </h3>
    <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
      {description}
    </p>
    <div className={`
      mt-4 h-1 w-0 group-hover:w-full transition-all duration-500 rounded-full
      ${isDark ? 'bg-accent-teal' : 'bg-accent-blue'}
    `} />
  </motion.div>
);

export default Map;
