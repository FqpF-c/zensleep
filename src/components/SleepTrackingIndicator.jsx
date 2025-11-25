import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Clock } from 'lucide-react';
import { useSleepTracking } from '../context/SleepTrackingContext';
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

const SleepTrackingIndicator = () => {
  const { isSleeping, sleepStartTime } = useSleepTracking();
  const location = useLocation();
  const [elapsedTime, setElapsedTime] = useState('0:00');

  // Don't show on band demo page
  const shouldShow = isSleeping && location.pathname !== '/band-demo';

  useEffect(() => {
    if (!isSleeping || !sleepStartTime) return;

    const updateElapsed = () => {
      const now = Date.now();
      const elapsed = now - sleepStartTime;
      const hours = Math.floor(elapsed / (1000 * 60 * 60));
      const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((elapsed % (1000 * 60)) / 1000);
      
      if (hours > 0) {
        setElapsedTime(`${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setElapsedTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      }
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);

    return () => clearInterval(interval);
  }, [isSleeping, sleepStartTime]);

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          className="fixed top-24 right-6 z-40 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl px-4 py-3 shadow-2xl border border-white/20"
        >
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            >
              <Moon className="w-5 h-5 text-white" />
            </motion.div>
            <div className="text-white">
              <div className="text-xs font-semibold opacity-90">Sleep Tracking Active</div>
              <div className="flex items-center gap-1 text-sm font-bold">
                <Clock className="w-3 h-3" />
                {elapsedTime}
              </div>
            </div>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SleepTrackingIndicator;
