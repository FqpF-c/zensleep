import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import TopNav from '../components/TopNav';

const Recommendations = () => {
  return (
    <div className="min-h-screen bg-dark-bg">
      <Sidebar />
      <TopNav />
      
      <div className="ml-64 pt-28 p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2 text-white">
            AI Recommendations
          </h1>
          <p className="text-lg text-gray-400">
            Personalized insights powered by Gemini AI
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="backdrop-blur-xl rounded-2xl p-8 border shadow-xl text-center bg-dark-card/60 border-dark-border"
        >
          <p className="text-lg text-gray-400">
            AI recommendation engine ready for Gemini API integration
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Recommendations;
