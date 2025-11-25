import { motion } from 'framer-motion';
import { Sparkles, Music } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSleepLogs, saveAIAnalysis } from '../services/firestoreService';
import { analyzeSleepData } from '../services/aiService';

const AIAnalysisButton = ({ onAnalysisComplete, hasAnalysis = false }) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setError('');
    
    try {
      const sleepLogs = await getSleepLogs(currentUser.uid);
      
      if (sleepLogs.length === 0) {
        setError('No sleep logs found. Please add some sleep data first!');
        setAnalyzing(false);
        return;
      }

      // Logs are already sorted by the service
      const analysis = await analyzeSleepData(sleepLogs);

      // Save analysis to new Firestore structure
      await saveAIAnalysis(currentUser.uid, {
        analysis: analysis,
        logsCount: sleepLogs.length,
      });

      if (onAnalysisComplete) {
        onAnalysisComplete(analysis);
      }

      setAnalyzing(false);
    } catch (error) {
      console.error('Error analyzing data:', error);
      setError(error.message || 'Failed to analyze sleep data');
      setAnalyzing(false);
    }
  };

  const handleRelaxMode = () => {
    navigate('/relax');
  };

  return (
    <>
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/50 text-red-300 text-sm"
        >
          {error}
        </motion.div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAnalyze}
          disabled={analyzing}
          className="relative group overflow-hidden px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold shadow-lg disabled:opacity-50"
        >
          <div className="relative z-10 flex items-center justify-center gap-3">
            <Sparkles className={`w-5 h-5 ${analyzing ? 'animate-spin' : ''}`} />
            {analyzing ? 'Analyzing with AI...' : 'Get AI Analysis'}
          </div>
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500"
            initial={{ x: '100%' }}
            whileHover={{ x: 0 }}
            transition={{ duration: 0.3 }}
          />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleRelaxMode}
          className={`relative px-8 py-4 rounded-2xl backdrop-blur-sm border text-white font-semibold shadow-lg transition-all overflow-hidden ${
            hasAnalysis 
              ? 'bg-gradient-to-r from-green-600/80 to-emerald-600/80 border-green-500/50 hover:from-green-600 hover:to-emerald-600' 
              : 'bg-slate-700/60 border-slate-600/50 hover:bg-slate-700/80'
          }`}
        >
          {hasAnalysis && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20"
              animate={{
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          )}
          <div className="relative z-10 flex items-center justify-center gap-3">
            <Music className="w-5 h-5" />
            Good Sleep Mode
            {hasAnalysis && <span className="text-xs">✨</span>}
          </div>
        </motion.button>
      </div>

    </>
  );
};

export default AIAnalysisButton;
