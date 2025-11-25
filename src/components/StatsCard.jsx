import { motion } from 'framer-motion';

const StatsCard = ({ value, label, bgColor = 'bg-chart-bar1' }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="flex flex-col items-center gap-2"
    >
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={`w-16 h-24 ${bgColor} rounded-t-full origin-bottom`}
      />
      <span className="text-2xl font-bold text-white">{value}</span>
      <span className="text-xs text-gray-400">{label}</span>
    </motion.div>
  );
};

export default StatsCard;
