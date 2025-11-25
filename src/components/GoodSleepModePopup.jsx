import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Suspense, lazy } from 'react';
import { useSleepTracking } from '../context/SleepTrackingContext';
// Lazy-load RelaxMode to reduce initial popup lag
const RelaxMode = lazy(() => import('../pages/RelaxMode'));

const GoodSleepModePopup = () => {
  const { showGoodSleepMode, closeGoodSleepMode } = useSleepTracking();

  return (
    <AnimatePresence>
      {showGoodSleepMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/90 z-50 overflow-y-auto will-change-transform will-change-opacity"
          style={{ transform: 'translateZ(0)' }}
        >
          <div className="relative min-h-screen">
            <button
              onClick={closeGoodSleepMode}
              className="fixed top-6 right-6 z-[60] w-12 h-12 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-white transition-all hover:scale-110"
            >
              <X className="w-6 h-6" />
            </button>

            <Suspense
              fallback={
                <div className="flex items-center justify-center min-h-screen text-zinc-200">
                  Loading relax mode...
                </div>
              }
            >
              <RelaxMode isPopup={true} />
            </Suspense>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GoodSleepModePopup;
