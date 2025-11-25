import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!currentUser) return null;

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 w-11/12 max-w-7xl"
    >
      <div className={`
        relative backdrop-blur-2xl rounded-[20px] px-8 py-5 border
        transition-all duration-300
        ${isDark 
          ? 'bg-gradient-to-r from-dark-card/90 to-dark-cardLight/80 border-dark-borderLight shadow-glass' 
          : 'bg-gradient-to-r from-light-card/95 to-light-cardLight/85 border-light-border shadow-glass-light'
        }
      `}>
        <div className="flex items-center justify-between">
          <Link to="/dashboard">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-3"
            >
              <div className={`
                w-10 h-10 rounded-xl flex items-center justify-center
                ${isDark 
                  ? 'bg-gradient-to-br from-accent-teal to-accent-blue' 
                  : 'bg-gradient-to-br from-accent-blue to-accent-purple'
                }
              `}>
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </div>
              <h1 className={`text-2xl font-bold bg-gradient-to-r ${
                isDark 
                  ? 'from-accent-tealLight to-accent-blueLight' 
                  : 'from-accent-blue to-accent-purple'
              } bg-clip-text text-transparent`}>
                ZenSleep
              </h1>
            </motion.div>
          </Link>
          
          <div className="flex items-center gap-1">
            <NavLink to="/dashboard" label="Dashboard" isDark={isDark} />
            <NavLink to="/logs" label="Logs" isDark={isDark} />
            <NavLink to="/recommendations" label="Recommendations" isDark={isDark} />
            <NavLink to="/relax" label="Relax Mode" isDark={isDark} />
            <NavLink to="/map" label="Map" isDark={isDark} />
            <NavLink to="/profile" label="Profile" isDark={isDark} />
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className={`
                ml-2 px-5 py-2.5 rounded-xl font-medium transition-all backdrop-blur-xl
                ${isDark 
                  ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20' 
                  : 'bg-red-500/5 hover:bg-red-500/10 text-red-600 border border-red-500/10'
                }
              `}
            >
              Logout
            </motion.button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

const NavLink = ({ to, label, isDark }) => (
  <Link to={to}>
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`
        px-4 py-2.5 rounded-xl font-medium transition-all
        ${isDark 
          ? 'text-gray-300 hover:text-accent-tealLight hover:bg-dark-bg/50' 
          : 'text-gray-700 hover:text-accent-blue hover:bg-light-bg/50'
        }
      `}
    >
      {label}
    </motion.div>
  </Link>
);

export default Navbar;
