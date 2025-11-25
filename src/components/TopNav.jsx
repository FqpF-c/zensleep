import { motion } from 'framer-motion';
import { Search, Bell, Menu } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const TopNav = () => {
  const { isDark } = useTheme();

  const navItems = ['Products', 'News', 'Statistics', 'Reports'];

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-64 right-0 h-20 bg-dark-bg border-b border-dark-border z-40 flex items-center px-8"
    >
      {/* Left side - Navigation links */}
      <div className="flex items-center gap-8 flex-1">
        {navItems.map((item, index) => (
          <motion.button
            key={item}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`
              text-sm font-medium transition-colors duration-300
              ${item === 'Statistics' 
                ? 'text-white border-b-2 border-neon-cyan pb-1' 
                : 'text-gray-400 hover:text-white'
              }
            `}
          >
            {item}
          </motion.button>
        ))}
      </div>

      {/* Right side - Icons */}
      <div className="flex items-center gap-6">
        {/* Search */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <Search className="w-5 h-5" />
        </motion.button>

        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="relative text-gray-400 hover:text-white transition-colors"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-neon-pink rounded-full text-[10px] text-white flex items-center justify-center">
            3
          </span>
        </motion.button>

        {/* Profile */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center cursor-pointer"
        >
          <span className="text-white font-semibold text-sm">A</span>
        </motion.div>

        {/* Menu */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <Menu className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.nav>
  );
};

export default TopNav;
