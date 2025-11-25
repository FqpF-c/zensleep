import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const SleepProgressCircle = ({ currentHours = 0, targetHours = 8 }) => {
  const [displayHours, setDisplayHours] = useState(0);
  const percentage = Math.min((currentHours / targetHours) * 100, 100);
  const circumference = 2 * Math.PI * 90;
  const offset = circumference - (percentage / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0;
      const increment = currentHours / 50;
      const interval = setInterval(() => {
        current += increment;
        if (current >= currentHours) {
          setDisplayHours(currentHours);
          clearInterval(interval);
        } else {
          setDisplayHours(current);
        }
      }, 20);
      return () => clearInterval(interval);
    }, 300);
    return () => clearTimeout(timer);
  }, [currentHours]);

  const getQualityText = () => {
    if (percentage >= 90) return { text: 'Excellent', color: 'from-green-400 to-emerald-500' };
    if (percentage >= 75) return { text: 'Good', color: 'from-blue-400 to-cyan-500' };
    if (percentage >= 60) return { text: 'Fair', color: 'from-yellow-400 to-orange-500' };
    return { text: 'Poor', color: 'from-red-400 to-pink-500' };
  };

  const quality = getQualityText();

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-64 h-64">
        <svg className="transform -rotate-90 w-full h-full">
          <defs>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" className="text-purple-500" style={{ stopColor: 'currentColor' }} />
              <stop offset="100%" className="text-pink-500" style={{ stopColor: 'currentColor' }} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <circle
            cx="128"
            cy="128"
            r="90"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="20"
            fill="none"
          />
          
          <motion.circle
            cx="128"
            cy="128"
            r="90"
            stroke="url(#progressGradient)"
            strokeWidth="20"
            fill="none"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 2, ease: 'easeOut' }}
            style={{
              strokeDasharray: circumference,
              filter: 'url(#glow)',
            }}
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative"
          >
            <div className="text-6xl font-bold text-white mb-2">
              {displayHours.toFixed(1)}
            </div>
            <div className="text-sm text-white/60">
              / {targetHours}h target
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className={`px-8 py-3 rounded-full bg-gradient-to-r ${quality.color} text-white font-semibold shadow-lg`}
      >
        {quality.text} Sleep Quality
      </motion.div>

      <div className="text-center text-white/70 text-sm">
        Average sleep: {targetHours} hours
      </div>
    </div>
  );
};

export default SleepProgressCircle;
