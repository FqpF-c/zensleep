import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home,
  BarChart3,
  Watch,
  BookOpen,
  Settings,
  LogOut,
  Moon,
  Link as LinkIcon,
  Unlink,
  Wifi,
  Usb,
  X,
  Globe
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSleepTracking } from '../context/SleepTrackingContext';
import { useState } from 'react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { openGoodSleepMode, arduinoConnected, connectArduino, disconnectArduino, isSleeping, connectionType, esp32IP, backendURL, setBackendURL } = useSleepTracking();
  const [isConnecting, setIsConnecting] = useState(false);
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [connectionMode, setConnectionMode] = useState('webhook'); // Default to webhook
  const [customBackendURL, setCustomBackendURL] = useState(backendURL || 'https://rm9blh8b1e.execute-api.ap-south-1.amazonaws.com/prod');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleArduinoConnection = async () => {
    if (arduinoConnected) {
      await disconnectArduino();
    } else {
      setShowConnectionModal(true);
    }
  };
  
  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      if (connectionMode === 'webhook') {
        // Use custom URL if provided, otherwise use default
        const urlToUse = customBackendURL.trim() || backendURL;
        await connectArduino('webhook', '', urlToUse);
      } else if (connectionMode === 'wifi') {
        await connectArduino('wifi');
      } else {
        await connectArduino('usb');
      }
      setShowConnectionModal(false);
    } catch (error) {
      console.error('Connection error:', error);
      const errorMessage = connectionMode === 'webhook' 
        ? error.message || 'Connection failed. Make sure the backend server is running and the ESP32 is sending data.'
        : error.message || 'Connection failed. Make sure the ZenSleep Band is connected to the same WiFi network.';
      alert(errorMessage);
    } finally {
      setIsConnecting(false);
    }
  };

  const menuItems = [
    { name: 'Home', icon: Home, path: '/' },
    { name: 'Dashboard', icon: BarChart3, path: '/dashboard' },
    { name: 'Sleep Band', icon: Watch, path: '/band' },
    { name: 'Sleep Logs', icon: BookOpen, path: '/logs' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed left-0 top-0 h-screen w-72 flex flex-col z-50
                 bg-gradient-to-b from-zinc-900 to-zinc-900/95 border-r border-zinc-800/50"
    >
      {/* Logo/Header Section */}
      <div className="p-6 flex items-center gap-3 border-b border-zinc-800/50">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/20">
          <Moon className="w-6 h-6 text-white" />
        </div>
        <div>
          <span className="text-xl font-bold text-purple-400">ZenSleep</span>
          <p className="text-xs text-zinc-500 mt-0.5">Sleep Analytics Platform</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link key={item.path} to={item.path}>
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-300 border border-purple-500/30 shadow-lg shadow-purple-500/10' 
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100'
                  }`}
              >
                {isActive && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
                )}
                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-300' : 'text-zinc-400'}`} />
                <span className="font-medium">{item.name}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Good Sleep Button */}
      <div className="p-4 pt-0">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => openGoodSleepMode(false)}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-colors duration-200"
        >
          <Moon className="w-5 h-5" />
          <span>Good Sleep</span>
        </motion.button>
      </div>

      {/* Arduino Connection Button */}
      <div className="p-4 pt-0">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleArduinoConnection}
          disabled={isConnecting || isSleeping}
          className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl shadow-lg transition-colors duration-200 ${
            arduinoConnected
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600 shadow-green-500/20'
              : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600 shadow-blue-500/20'
          } ${(isConnecting || isSleeping) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {arduinoConnected ? (
            <>
              <Unlink className="w-5 h-5" />
              <span>Disconnect Band</span>
            </>
          ) : (
            <>
              <LinkIcon className="w-5 h-5" />
              <span>{isConnecting ? 'Connecting...' : 'Connect Band'}</span>
            </>
          )}
        </motion.button>
        {arduinoConnected && (
          <p className="text-xs text-zinc-500 mt-2 text-center">
            {connectionType === 'webhook' 
              ? 'Webhook Connected' 
              : connectionType === 'wifi' 
                ? `WiFi: ${esp32IP}` 
                : 'USB Connected'}
          </p>
        )}
      </div>
      
      {/* Connection Modal */}
      <AnimatePresence>
        {showConnectionModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => !isConnecting && setShowConnectionModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-900 rounded-xl p-6 max-w-md w-full border border-zinc-800"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Connect Band</h3>
                <button
                  onClick={() => !isConnecting && setShowConnectionModal(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-zinc-400 mb-2 block">Connection Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setConnectionMode('webhook')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        connectionMode === 'webhook'
                          ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                          : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      <Globe className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs font-medium">Webhook</div>
                    </button>
                    <button
                      onClick={() => setConnectionMode('usb')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        connectionMode === 'usb'
                          ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                          : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      <Usb className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs font-medium">USB</div>
                    </button>
                    <button
                      onClick={() => setConnectionMode('wifi')}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        connectionMode === 'wifi'
                          ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                          : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      <Wifi className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs font-medium">WiFi</div>
                    </button>
                  </div>
                </div>
                
                {connectionMode === 'webhook' && (
                  <div className="space-y-3">
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                      <p className="text-xs text-green-300 mb-2">
                        🌐 <strong>Webhook Mode</strong>
                      </p>
                      <p className="text-xs text-green-300/80">
                        ESP32 sends data to AWS automatically. Just connect to the backend to receive it.
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-zinc-400 mb-2 block">Backend URL</label>
                      <input
                        type="text"
                        value={customBackendURL}
                        onChange={(e) => setCustomBackendURL(e.target.value)}
                        placeholder="https://your-backend-url.com"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      />
                      <p className="text-xs text-zinc-500 mt-1">
                        Default: AWS API Gateway endpoint
                      </p>
                    </div>
                  </div>
                )}
                
                {connectionMode === 'wifi' && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 mb-4">
                    <p className="text-xs text-blue-300 text-center mb-2">
                      📡 Connect to WiFi network: <strong>ZenSleep-Band</strong>
                    </p>
                    <p className="text-xs text-blue-300 text-center">
                      (Open network, no password required)
                    </p>
                  </div>
                )}
                
                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-indigo-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isConnecting 
                    ? (connectionMode === 'webhook' 
                        ? 'Connecting to Backend...' 
                        : connectionMode === 'wifi' 
                          ? 'Discovering...' 
                          : 'Connecting...') 
                    : 'Connect'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Status Section */}
      <div className="p-4 border-t border-zinc-800/50">
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400">System Status</span>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${arduinoConnected ? 'bg-green-400 animate-pulse' : 'bg-zinc-500'}`} />
              <span className={`text-xs ${arduinoConnected ? 'text-green-400' : 'text-zinc-500'}`}>
                {arduinoConnected ? 'Band Connected' : 'Band Disconnected'}
              </span>
            </div>
          </div>
          <p className="text-xs text-zinc-500">
            {arduinoConnected ? 'Band is active and ready' : 'Connect band to start tracking'}
          </p>
        </div>
      </div>

      {/* Logout Button */}
      <div className="p-4 pt-0">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-zinc-800/50 text-zinc-400 rounded-xl hover:bg-red-700 hover:text-white transition-colors duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </motion.button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
