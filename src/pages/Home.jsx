import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSleepLogs, getLatestAIAnalysis } from '../services/firestoreService';
import SleepCalendar from '../components/SleepCalendar';
import AIAnalysisButton from '../components/AIAnalysisButton';
import { Moon, Sun, CloudMoon, TrendingUp, Sparkles } from 'lucide-react';

// Utility function to clean markdown and formatting from text
const cleanText = (text) => {
  if (!text) return '';
  
  return String(text)
    // Remove markdown bold/italic markers
    .replace(/\*\*([^*]+)\*\*/g, '$1') // **bold**
    .replace(/\*([^*]+)\*/g, '$1') // *italic* or *bullet
    .replace(/_([^_]+)_/g, '$1') // _italic_
    .replace(/__([^_]+)__/g, '$1') // __bold__
    // Remove markdown headers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove markdown links but keep text
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    // Remove markdown code blocks
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    // Remove extra asterisks at start/end of lines
    .replace(/^\*\s*/gm, '')
    .replace(/\s*\*$/gm, '')
    // Remove numbered list markers
    .replace(/^\d+\.\s+/gm, '')
    // Clean up multiple spaces
    .replace(/\s{2,}/g, ' ')
    // Trim whitespace
    .trim();
};

const Home = () => {
  const { currentUser } = useAuth();
  const [lastNightSleep, setLastNightSleep] = useState(null);
  const [weekAverage, setWeekAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [greeting, setGreeting] = useState('');
  const [greetingIcon, setGreetingIcon] = useState(null);

  useEffect(() => {
    if (currentUser) {
      fetchSleepData();
      fetchLatestAnalysis();
      updateGreeting();
    }
  }, [currentUser]);

  const updateGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 0 && hour < 12) {
      setGreeting('Good Morning');
      setGreetingIcon(<Sun className="w-7 h-7 text-purple-400" />);
    } else if (hour >= 12 && hour < 18) {
      setGreeting('Good Afternoon');
      setGreetingIcon(<Sun className="w-7 h-7 text-purple-400" />);
    } else {
      setGreeting('Good Evening');
      setGreetingIcon(<CloudMoon className="w-7 h-7 text-purple-400" />);
    }
  };

  const fetchSleepData = async () => {
    try {
      setLoading(true);
      const logs = await getSleepLogs(currentUser.uid);
      
      console.log('Fetched sleep logs:', logs);
      
      if (logs.length > 0) {
        // Get the most recent sleep log (already sorted by date desc)
        const mostRecent = logs[0];
        console.log('Most recent sleep log:', mostRecent);
        
        // Ensure hours is a number
        if (mostRecent.hours !== undefined) {
          setLastNightSleep({
            ...mostRecent,
            hours: Number(mostRecent.hours) || 0
          });
        } else {
          setLastNightSleep(mostRecent);
        }
        
        // Calculate week average
        const recentLogs = logs.slice(0, 7);
        const total = recentLogs.reduce((sum, log) => {
          const hours = Number(log.hours) || 0;
          return sum + hours;
        }, 0);
        setWeekAverage(recentLogs.length > 0 ? total / recentLogs.length : 0);
      } else {
        setLastNightSleep(null);
        setWeekAverage(0);
      }
      setLoading(false);
    } catch (error) {
      console.warn('⚠️ Error fetching sleep data (offline mode):', error.message);
      // Try to load from cache
      const cachedLogs = localStorage.getItem(`sleepLogs_${currentUser.uid}`);
      if (cachedLogs) {
        try {
          const logs = JSON.parse(cachedLogs);
          if (logs.length > 0) {
            const mostRecent = logs[0];
            setLastNightSleep({
              ...mostRecent,
              hours: Number(mostRecent.hours) || 0
            });
            const recentLogs = logs.slice(0, 7);
            const total = recentLogs.reduce((sum, log) => {
              const hours = Number(log.hours) || 0;
              return sum + hours;
            }, 0);
            setWeekAverage(recentLogs.length > 0 ? total / recentLogs.length : 0);
          }
        } catch (e) {
          console.warn('Failed to parse cached logs');
        }
      }
      setLoading(false);
    }
  };

  const fetchLatestAnalysis = async () => {
    try {
      const analysis = await getLatestAIAnalysis(currentUser.uid);
      if (analysis) {
        setLatestAnalysis(analysis.analysis);
      }
    } catch (error) {
      console.error('Error fetching analysis:', error);
    }
  };

  const handleAnalysisComplete = (newAnalysis) => {
    setLatestAnalysis(newAnalysis);
    // Refresh the analysis display
    fetchLatestAnalysis();
  };

  const getQualityColor = (quality) => {
    const colors = {
      excellent: 'bg-green-500',
      good: 'bg-green-500',
      fair: 'bg-yellow-500',
      poor: 'bg-red-500',
    };
    return colors[quality?.toLowerCase()] || 'bg-gray-500';
  };

  const getQualityText = (quality) => {
    const texts = {
      excellent: 'Excellent',
      good: 'Good',
      fair: 'Fair',
      poor: 'Poor',
    };
    return texts[quality?.toLowerCase()] || 'N/A';
  };

  // Calculate sleep stages (mock data for now, would come from actual tracking)
  const calculateSleepStages = () => {
    if (!lastNightSleep) return { deep: 0, rem: 0, light: 0 };
    
    const totalHours = Number(lastNightSleep.hours || 0);
    return {
      deep: (totalHours * 0.3).toFixed(1),
      rem: (totalHours * 0.25).toFixed(1),
      light: (totalHours * 0.45).toFixed(1),
    };
  };

  const sleepStages = calculateSleepStages();

  // Get sleep hours - check multiple possible fields
  const getSleepHours = () => {
    if (!lastNightSleep) return 0;
    
    // Try different possible field names
    const hours = lastNightSleep.hours || 
                  lastNightSleep.sleepHours || 
                  lastNightSleep.duration || 
                  0;
    
    // Convert to number and handle string numbers
    const numHours = typeof hours === 'string' ? parseFloat(hours) : Number(hours);
    
    // If we have startTime and endTime, calculate from those
    if (!numHours && lastNightSleep.startTime && lastNightSleep.endTime) {
      const start = new Date(lastNightSleep.startTime);
      const end = new Date(lastNightSleep.endTime);
      const diffMs = end - start;
      const diffHours = diffMs / (1000 * 60 * 60);
      return diffHours > 0 ? diffHours : 0;
    }
    
    return numHours || 0;
  };

  const sleepHours = getSleepHours();
  const targetHours = 8;
  const percentage = Math.min((sleepHours / targetHours) * 100, 100);
  const circumference = 2 * Math.PI * 93; // radius = 100 - 7 (half stroke)
  const offset = circumference - (percentage / 100) * circumference;
  
  console.log('Sleep hours calculation:', {
    lastNightSleep,
    hours: lastNightSleep?.hours,
    calculated: sleepHours,
    percentage
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 ml-72">
      {/* Welcome Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <p className="text-zinc-500 text-sm mb-1">Welcome back,</p>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">{greeting}</h1>
          {greetingIcon}
        </div>
      </motion.div>

      {/* Main Grid - 3 columns on XL */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Sleep Score Card - Left Column, 1 column */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-br from-zinc-900 to-zinc-800/50 border border-zinc-800 rounded-xl p-5 overflow-hidden mb-6"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2 mb-4">
            <Moon className="w-4 h-4 text-purple-400" />
            <h2 className="text-lg font-semibold text-zinc-100">Last Night's Sleep</h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <p className="text-zinc-400 text-sm">Loading...</p>
            </div>
          ) : lastNightSleep ? (
            <div className="flex flex-col items-center">
              {/* Circular Progress Component */}
              <div className="relative w-[140px] h-[140px] mb-4">
                <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 200 200">
                  {/* Background circle */}
                  <circle
                    cx="100"
                    cy="100"
                    r="93"
                    stroke="#27272a"
                    strokeWidth="14"
                    fill="none"
                  />
                  {/* Progress circle with gradient */}
                  <defs>
                    <linearGradient id="sleepGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="93"
                    stroke="url(#sleepGradient)"
                    strokeWidth="14"
                    fill="none"
                    strokeLinecap="round"
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    style={{
                      strokeDasharray: circumference,
                      filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.5))',
                    }}
                  />
                </svg>
                {/* Center text overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-2xl font-bold text-purple-300">{sleepHours.toFixed(1)}</div>
                  <div className="text-xs text-zinc-500">/ 8 hrs</div>
                </div>
              </div>

              {/* Sleep Quality Label */}
              <div className="mb-4 text-center">
                <p className="text-xs text-zinc-400 mb-1">Sleep Quality</p>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm text-green-400 font-semibold">{getQualityText(lastNightSleep.quality)}</span>
                </div>
              </div>

              {/* Bedtime/Wake Time Stats */}
              <div className="flex items-center justify-center gap-6 w-full">
                <div className="text-center">
                  <p className="text-xs text-zinc-500 mb-0.5">Bedtime</p>
                  <p className="text-sm font-semibold text-zinc-200">
                    {lastNightSleep.startTime 
                      ? new Date(lastNightSleep.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                      : '10:30 PM'}
                  </p>
                </div>
                <div className="w-px h-8 bg-zinc-700" />
                <div className="text-center">
                  <p className="text-xs text-zinc-500 mb-0.5">Wake up</p>
                  <p className="text-sm font-semibold text-zinc-200">
                    {lastNightSleep.endTime 
                      ? new Date(lastNightSleep.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                      : '6:15 AM'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-zinc-400">
              <Moon className="w-12 h-12 mb-3 opacity-50" />
              <p className="text-sm">No sleep data yet</p>
              <p className="text-xs">Start tracking your sleep to see insights</p>
            </div>
          )}
        </motion.div>

        {/* Calendar Card - Right Section, 2 columns */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="xl:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-6"
        >
          <h2 className="text-base font-semibold text-zinc-100 mb-2">Sleep Calendar</h2>
          <SleepCalendar />
        </motion.div>
      </div>

      {/* Quick Stats Row - 3 Cards, Full Width */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 xl:col-span-3 mb-6">
        {/* Card 1 - Deep Sleep */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/20 border border-indigo-800/50 rounded-xl p-4 text-center"
        >
          <h3 className="text-xs text-zinc-400 mb-1">Deep Sleep</h3>
          <p className="text-xl font-bold text-indigo-300">{sleepStages.deep} hrs</p>
        </motion.div>

        {/* Card 2 - REM Sleep */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-800/50 rounded-xl p-4 text-center"
        >
          <h3 className="text-xs text-zinc-400 mb-1">REM Sleep</h3>
          <p className="text-xl font-bold text-blue-300">{sleepStages.rem} hrs</p>
        </motion.div>

        {/* Card 3 - Light Sleep */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-cyan-900/40 to-cyan-800/20 border border-cyan-800/50 rounded-xl p-4 text-center"
        >
          <h3 className="text-xs text-zinc-400 mb-1">Light Sleep</h3>
          <p className="text-xl font-bold text-cyan-300">{sleepStages.light} hrs</p>
        </motion.div>
      </div>

      {/* AI Analysis Button Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="xl:col-span-3 mb-6"
      >
        <AIAnalysisButton 
          onAnalysisComplete={handleAnalysisComplete}
          hasAnalysis={!!latestAnalysis}
        />
      </motion.div>

      {/* AI Sleep Analysis Card - Full Width, Bottom */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="xl:col-span-3 bg-gradient-to-br from-purple-900/30 to-blue-900/30 border border-purple-800/50 rounded-xl p-4 overflow-hidden relative"
      >
        {/* Decorative Glow Element */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        {/* Card Header */}
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <h2 className="text-lg font-semibold text-zinc-100">AI Sleep Analysis</h2>
          </div>
        </div>

        {/* Card Content */}
        {latestAnalysis ? (
          <div className="space-y-4 relative z-10">
            {/* Summary Section */}
            <div className="bg-zinc-900/50 border border-purple-800/30 hover:border-purple-700/50 rounded-lg p-4 transition-all duration-200">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <h3 className="text-sm font-semibold text-zinc-200">Overall Summary</h3>
                {latestAnalysis.score && (
                  <span className="ml-auto text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300">
                    Score: {latestAnalysis.score}/100
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {cleanText(latestAnalysis.summary) || 'Your sleep patterns show consistent improvement.'}
              </p>
            </div>

            {/* Insights Grid */}
            {latestAnalysis.insights && latestAnalysis.insights.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <Moon className="w-4 h-4 text-blue-400" />
                  Key Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {latestAnalysis.insights.map((insight, index) => (
                    <div key={index} className="bg-zinc-900/50 border border-blue-800/30 hover:border-blue-700/50 rounded-lg p-3 transition-all duration-200">
                      <p className="text-xs text-zinc-400 leading-relaxed">{cleanText(insight)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations Grid */}
            {latestAnalysis.recommendations && latestAnalysis.recommendations.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Recommendations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {latestAnalysis.recommendations.map((rec, index) => (
                    <div key={index} className="bg-zinc-900/50 border border-purple-800/30 hover:border-purple-700/50 rounded-lg p-3 transition-all duration-200">
                      <p className="text-xs text-zinc-400 leading-relaxed">{cleanText(rec)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Tips */}
            {latestAnalysis.tips && latestAnalysis.tips.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-300 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  Quick Tips
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {latestAnalysis.tips.map((tip, index) => (
                    <div key={index} className="bg-zinc-900/30 border border-yellow-800/20 rounded-lg p-2">
                      <p className="text-xs text-zinc-400">{cleanText(tip)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths & Areas for Improvement */}
            {(latestAnalysis.strengths || latestAnalysis.areasForImprovement) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {latestAnalysis.strengths && latestAnalysis.strengths.length > 0 && (
                  <div className="bg-green-900/20 border border-green-800/30 rounded-lg p-3">
                    <h4 className="text-xs font-semibold text-green-400 mb-2">Strengths</h4>
                    <ul className="space-y-1">
                      {latestAnalysis.strengths.map((strength, index) => (
                        <li key={index} className="text-xs text-zinc-400 flex items-start gap-2">
                          <span className="text-green-400 mt-0.5">•</span>
                          <span>{cleanText(strength)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {latestAnalysis.areasForImprovement && latestAnalysis.areasForImprovement.length > 0 && (
                  <div className="bg-yellow-900/20 border border-yellow-800/30 rounded-lg p-3">
                    <h4 className="text-xs font-semibold text-yellow-400 mb-2">Areas for Improvement</h4>
                    <ul className="space-y-1">
                      {latestAnalysis.areasForImprovement.map((area, index) => (
                        <li key={index} className="text-xs text-zinc-400 flex items-start gap-2">
                          <span className="text-yellow-400 mt-0.5">•</span>
                          <span>{cleanText(area)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Pattern & Concern */}
            {(latestAnalysis.pattern || latestAnalysis.concern) && (
              <div className="flex flex-col md:flex-row gap-3">
                {latestAnalysis.pattern && (
                  <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-3 flex-1">
                    <h4 className="text-xs font-semibold text-blue-400 mb-1">Pattern</h4>
                    <p className="text-xs text-zinc-400 capitalize">{cleanText(latestAnalysis.pattern)}</p>
                  </div>
                )}
                {latestAnalysis.concern && (
                  <div className="bg-red-900/20 border border-red-800/30 rounded-lg p-3 flex-1">
                    <h4 className="text-xs font-semibold text-red-400 mb-1">Concern</h4>
                    <p className="text-xs text-zinc-400">{cleanText(latestAnalysis.concern)}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 relative z-10">
            <Sparkles className="w-12 h-12 text-purple-400/50 mx-auto mb-3" />
            <p className="text-zinc-400 text-sm">Click "Get AI Analysis" above to generate personalized sleep insights</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Home;
