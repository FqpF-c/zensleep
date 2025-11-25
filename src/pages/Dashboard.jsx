import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { getSleepLogs } from '../services/firestoreService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Moon, Zap, TrendingUp, Clock } from 'lucide-react';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    avgSleepTime: 0,
    sleepQuality: 0,
    consistency: 0,
    deepSleep: 0,
  });

  useEffect(() => {
    if (currentUser) {
      fetchSleepData();
    }
  }, [currentUser]);

  const fetchSleepData = async () => {
    try {
      const sleepLogs = await getSleepLogs(currentUser.uid);
      setLogs(sleepLogs);
      calculateStats(sleepLogs);
    } catch (error) {
      console.error('Error fetching sleep data:', error);
    }
  };

  const calculateStats = (sleepLogs) => {
    if (sleepLogs.length === 0) return;

    const recentLogs = sleepLogs.slice(0, 7);
    const lastWeekLogs = sleepLogs.slice(7, 14);
    
    const avgSleep = recentLogs.reduce((sum, log) => sum + (log.hours || 0), 0) / recentLogs.length;
    const lastWeekAvg = lastWeekLogs.length > 0 
      ? lastWeekLogs.reduce((sum, log) => sum + (log.hours || 0), 0) / lastWeekLogs.length 
      : avgSleep;
    
    const qualityMap = { excellent: 100, good: 75, fair: 50, poor: 25 };
    const avgQuality = recentLogs.reduce((sum, log) => sum + (qualityMap[log.quality] || 50), 0) / recentLogs.length;
    
    const consistency = calculateConsistency(recentLogs);
    const deepSleepAvg = avgSleep * 0.3;

    setStats({
      avgSleepTime: avgSleep || 7.3,
      prevAvgSleepTime: lastWeekAvg || 6.8,
      sleepQuality: avgQuality || 86,
      consistency: consistency || 92,
      deepSleep: deepSleepAvg || 2.1,
    });
  };

  const calculateConsistency = (logs) => {
    if (logs.length < 2) return 0;
    let totalVariation = 0;
    for (let i = 1; i < logs.length; i++) {
      totalVariation += Math.abs((logs[i].hours || 0) - (logs[i-1].hours || 0));
    }
    const avgVariation = totalVariation / (logs.length - 1);
    return Math.max(0, 100 - (avgVariation * 20));
  };

  // Weekly sleep trends data - 7 days
  const weeklyTrendData = logs.length > 0 
    ? logs.slice(0, 7).reverse().map((log, index) => ({
        date: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index] || `Day ${index + 1}`,
        hours: log.hours || 0,
      }))
    : [
        { date: 'Mon', hours: 6.5 },
        { date: 'Tue', hours: 7.2 },
        { date: 'Wed', hours: 6.8 },
        { date: 'Thu', hours: 7.5 },
        { date: 'Fri', hours: 7.8 },
        { date: 'Sat', hours: 8.2 },
        { date: 'Sun', hours: 7.2 },
      ];

  // Sleep quality breakdown data - 6 categories
  const sleepQualityData = [
    { category: 'Deep Sleep', value: Math.min(100, Math.round(stats.deepSleep * 40)) || 85 },
    { category: 'REM Sleep', value: Math.round(stats.avgSleepTime * 10) || 75 },
    { category: 'Light Sleep', value: Math.round(stats.avgSleepTime * 12) || 90 },
    { category: 'Awake Time', value: Math.max(0, Math.min(100, 100 - (stats.avgSleepTime * 10))) || 95 },
    { category: 'Consistency', value: Math.round(stats.consistency) || 80 },
    { category: 'Efficiency', value: Math.round(stats.sleepQuality) || 88 },
  ];

  const sleepTimeChange = stats.prevAvgSleepTime 
    ? (stats.avgSleepTime - stats.prevAvgSleepTime).toFixed(1)
    : 0.5;

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8 ml-72">
      {/* Page Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold">Sleep Analytics</h1>
        <p className="text-zinc-400 mt-2">Track your sleep patterns and quality metrics</p>
      </motion.div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Card 1 - Average Sleep Time */}
            <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-800/50 rounded-xl hover:border-purple-700/60 transition-colors"
        >
          <div className="flex items-start justify-between pt-6 px-6 pb-6">
                <div>
              <p className="text-zinc-400 text-sm">Avg Sleep Time</p>
              <h2 className="text-3xl font-bold text-purple-300 mt-2">{stats.avgSleepTime.toFixed(1) || 7.3} hrs</h2>
              <p className="text-sm text-green-400 mt-1">+{sleepTimeChange} hrs from last week</p>
                </div>
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Moon className="w-6 h-6 text-purple-400" />
                </div>
              </div>
            </motion.div>

        {/* Card 2 - Sleep Quality */}
            <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-800/50 rounded-xl hover:border-blue-700/60 transition-colors"
        >
          <div className="flex items-start justify-between pt-6 px-6 pb-6">
            <div>
              <p className="text-zinc-400 text-sm">Sleep Quality</p>
              <h2 className="text-3xl font-bold text-blue-300 mt-2">{Math.round(stats.sleepQuality) || 86}%</h2>
              <p className="text-sm text-green-400 mt-1">+4% improvement</p>
              </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Zap className="w-6 h-6 text-blue-400" />
              </div>
          </div>
        </motion.div>

        {/* Card 3 - Consistency */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-800/50 rounded-xl hover:border-green-700/60 transition-colors"
        >
          <div className="flex items-start justify-between pt-6 px-6 pb-6">
            <div>
              <p className="text-zinc-400 text-sm">Consistency</p>
              <h2 className="text-3xl font-bold text-green-300 mt-2">{Math.round(stats.consistency) || 92}%</h2>
              <p className="text-sm text-green-400 mt-1">+8% this month</p>
                </div>
            <div className="p-3 bg-green-500/20 rounded-xl">
              <TrendingUp className="w-6 h-6 text-green-400" />
                </div>
              </div>
            </motion.div>

        {/* Card 4 - Deep Sleep */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/20 border border-indigo-800/50 rounded-xl hover:border-indigo-700/60 transition-colors"
        >
          <div className="flex items-start justify-between pt-6 px-6 pb-6">
            <div>
              <p className="text-zinc-400 text-sm">Deep Sleep</p>
              <h2 className="text-3xl font-bold text-indigo-300 mt-2">{stats.deepSleep.toFixed(1) || 2.1} hrs</h2>
              <p className="text-sm text-green-400 mt-1">+0.3 hrs average</p>
              </div>
            <div className="p-3 bg-indigo-500/20 rounded-xl">
              <Clock className="w-6 h-6 text-indigo-400" />
              </div>
          </div>
            </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1 - Weekly Sleep Trends */}
            <motion.div
          initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 overflow-hidden hover:border-zinc-700 transition-colors"
        >
          <h2 className="text-xl font-semibold text-zinc-100 mb-4">Weekly Sleep Trends</h2>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={weeklyTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis 
                dataKey="date" 
                stroke="#71717a"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                domain={[0, 10]}
                stroke="#71717a"
                style={{ fontSize: '12px' }}
              />
                  <Tooltip 
                    contentStyle={{ 
                  backgroundColor: '#18181b',
                  border: '1px solid #27272a',
                  borderRadius: '8px',
                  color: '#fafafa'
                    }}
                  />
                  <Line 
                    type="monotone" 
                dataKey="hours" 
                stroke="#a855f7"
                    strokeWidth={3}
                dot={{ fill: '#a855f7', r: 5 }}
                activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
          <p className="text-center text-sm text-zinc-400 mt-4">Sleep duration over the past 7 days</p>
            </motion.div>

        {/* Chart 2 - Sleep Quality Breakdown */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 overflow-hidden hover:border-zinc-700 transition-colors"
        >
          <h2 className="text-xl font-semibold text-zinc-100 mb-4">Sleep Quality Breakdown</h2>
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart data={sleepQualityData}>
              <PolarGrid stroke="#27272a" />
              <PolarAngleAxis 
                dataKey="category" 
                stroke="#71717a"
                style={{ fontSize: '11px' }}
              />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                stroke="#71717a"
                style={{ fontSize: '10px' }}
              />
              <Radar 
                name="Quality" 
                dataKey="value" 
                stroke="#6366f1"
                fill="#6366f1"
                fillOpacity={0.5}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#18181b',
                  border: '1px solid #27272a',
                  borderRadius: '8px',
                  color: '#fafafa'
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
          <p className="text-center text-sm text-zinc-400 mt-4">Overall sleep quality metrics</p>
            </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
