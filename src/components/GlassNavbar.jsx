import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { Home, BarChart2, BookOpen, Settings, Watch } from 'lucide-react';

const GlassNavbar = () => {
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/dashboard', icon: Home },
    { name: 'User Data', path: '/user-data', icon: BarChart2 },
    { name: 'Logs', path: '/logs', icon: BookOpen },
    { name: 'Band Demo', path: '/band-demo', icon: Watch },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="fixed top-6 left-0 right-0 z-50 flex justify-center"
    >
      <div className="relative bg-white/10 backdrop-blur-xl rounded-full border border-white/20 shadow-2xl px-4 py-2 w-[95%] max-w-6xl">
        <div className="flex items-center justify-center gap-1">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link key={item.path} to={item.path} className="flex-1">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative"
                >
                  <div className={`flex flex-col items-center gap-1.5 px-6 py-4 rounded-full transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-purple-500/40 to-pink-500/40' 
                      : 'hover:bg-white/10'
                  }`}>
                    <Icon className={`w-7 h-7 ${isActive ? 'text-white' : 'text-white/70'}`} strokeWidth={isActive ? 2.5 : 2} />
                    <span className={`text-xs font-semibold whitespace-nowrap ${isActive ? 'text-white' : 'text-white/70'}`}>
                      {item.name}
                    </span>
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-pink-500/30 rounded-full -z-10 blur-sm"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
};

export default GlassNavbar;
