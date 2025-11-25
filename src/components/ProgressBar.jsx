import { motion } from 'framer-motion';

const ProgressBar = ({ percentage, label, gradient = 'from-neon-purple to-neon-pink' }) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-2xl font-bold text-white">{percentage}%</span>
      </div>
      <div className="h-2 bg-dark-card rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r ${gradient} rounded-full`}
          style={{
            boxShadow: `0 0 10px ${gradient.includes('purple') ? '#8B5CF6' : '#FF0080'}`,
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
