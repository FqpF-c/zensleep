import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSleepLogs, getLatestAIAnalysis } from '../services/firestoreService';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, TrendingDown, Moon, Sun, Activity } from 'lucide-react';

const UserData = () => {
  const { currentUser } = useAuth();
  const [sleepData, setSleepData] = useState([]);
  const [stats, setStats] = useState({
    avgSleep: 0,
    avgQuality: 0,
    trend: 0,
    consistency: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchAnalysisData();
      fetchAIAnalysis();
    }
  }, [currentUser]);

  const fetchAnalysisData = async () => {
    try {
      const allLogs = await getSleepLogs(currentUser.uid);
      
      // Transform and take only the last 30 logs
      const transformedLogs = allLogs.slice(0, 30).map(data => {
        // Parse date properly to avoid timezone issues
        let dateObj;
        if (data.date && typeof data.date === 'string' && data.date.includes('-')) {
          const parts = data.date.split('-');
          dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        } else {
          dateObj = new Date(data.date);
        }
        
        return {
          date: dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          dateObj: dateObj,
          hours: data.hours || 0,
          quality: data.quality === 'excellent' ? 100 : data.quality === 'good' ? 75 : data.quality === 'fair' ? 50 : 25,
        };
      });
      
      // Calculate totals
      let totalHours = 0;
      let totalQuality = 0;
      transformedLogs.forEach(log => {
        totalHours += log.hours || 0;
        totalQuality += log.quality;
      });

      const count = transformedLogs.length;
      setStats({
        avgSleep: count > 0 ? (totalHours / count).toFixed(1) : 0,
        avgQuality: count > 0 ? Math.round(totalQuality / count) : 0,
        trend: count > 1 ? ((transformedLogs[0].hours - transformedLogs[transformedLogs.length - 1].hours) / transformedLogs[transformedLogs.length - 1].hours * 100).toFixed(0) : 0,
        consistency: count > 0 ? Math.round(100 - (Math.abs(totalHours / count - 8) / 8 * 100)) : 0,
      });

      setSleepData(transformedLogs.reverse());
      setLoading(false);
    } catch (error) {
      console.warn('⚠️ Error fetching analysis data (offline mode):', error.message);
      // getSleepLogs already handles offline mode and returns cached data
      setLoading(false);
    }
  };

  const fetchAIAnalysis = async () => {
    try {
      const analysis = await getLatestAIAnalysis(currentUser.uid);
      if (analysis && analysis.analysis) {
        setAiAnalysis(analysis.analysis);
      }
    } catch (error) {
      console.warn('⚠️ Error fetching AI analysis (offline mode):', error.message);
      // getLatestAIAnalysis already handles offline mode and returns cached data
    }
  };

  const radarData = [
    { metric: 'Duration', value: stats.avgSleep * 12.5 },
    { metric: 'Quality', value: stats.avgQuality },
    { metric: 'Consistency', value: stats.consistency },
    { metric: 'Regularity', value: 85 },
    { metric: 'Recovery', value: 78 },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Dark starry background */}
      <div className="fixed inset-0 bg-gradient-to-b from-gray-900 via-slate-900 to-black -z-10" />
      {/* Subtle animated gradient orbs */}
      <div className="fixed top-20 left-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse -z-10" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse -z-10" style={{ animationDelay: '2s' }} />
      {/* Grid pattern */}
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30 -z-10" />
      
      <div className="container mx-auto px-4 pt-40 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-4">Sleep Analysis Dashboard</h1>
          <p className="text-xl text-white/70">Comprehensive insights into your sleep patterns</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: Moon, label: 'Avg Sleep', value: `${stats.avgSleep}h`, color: 'from-blue-500 to-cyan-500' },
            { icon: Activity, label: 'Sleep Quality', value: `${stats.avgQuality}%`, color: 'from-purple-500 to-pink-500' },
            { icon: stats.trend > 0 ? TrendingUp : TrendingDown, label: 'Weekly Trend', value: `${stats.trend > 0 ? '+' : ''}${stats.trend}%`, color: stats.trend > 0 ? 'from-green-500 to-emerald-500' : 'from-red-500 to-orange-500' },
            { icon: Sun, label: 'Consistency', value: `${stats.consistency}%`, color: 'from-yellow-500 to-orange-500' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/90 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 shadow-xl"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-sm text-white/60">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-slate-800/90 backdrop-blur-sm rounded-3xl border border-slate-700/50 p-8 shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Sleep Duration Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={sleepData}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="#fff" opacity={0.5} />
                <YAxis stroke="#fff" opacity={0.5} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '12px' }} animationDuration={0} />
                <Area type="monotone" dataKey="hours" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorHours)" animationDuration={800} isAnimationActive={true} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-slate-800/90 backdrop-blur-sm rounded-3xl border border-slate-700/50 p-8 shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Sleep Quality Overview</h2>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.2)" />
                <PolarAngleAxis dataKey="metric" stroke="#fff" />
                <PolarRadiusAxis stroke="rgba(255,255,255,0.3)" />
                <Radar name="Sleep Metrics" dataKey="value" stroke="#ec4899" fill="#ec4899" fillOpacity={0.6} animationDuration={800} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Weekly Sleep Pattern</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sleepData.slice(-7)}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="date" stroke="#fff" opacity={0.5} />
              <YAxis stroke="#fff" opacity={0.5} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '12px' }} animationDuration={0} />
              <Bar dataKey="hours" fill="url(#barGradient)" radius={[10, 10, 0, 0]} animationDuration={800} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-white mb-4">AI-Powered Insights</h2>
          <div className="text-white/60 text-sm mb-6">
            {sleepData.length > 0 ? `Based on ${sleepData.length} sleep logs` : 'Add sleep logs to get AI insights'}
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-2">Sleep Pattern Analysis</h3>
              <p className="text-white/70">
                {sleepData.length > 0 
                  ? `Your sleep duration has been ${stats.avgSleep >= 7 && stats.avgSleep <= 9 ? 'optimal' : stats.avgSleep > 9 ? 'slightly high' : 'below recommended'}, averaging ${stats.avgSleep} hours per night. ${stats.avgSleep >= 7 ? 'This is within' : 'This is below'} the recommended 7-9 hours for optimal health.`
                  : 'Track your sleep for at least 5 days to get detailed pattern analysis.'}
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-2">Quality Assessment</h3>
              <p className="text-white/70">
                {sleepData.length > 0
                  ? `Your sleep quality score of ${stats.avgQuality}% indicates ${stats.avgQuality >= 75 ? 'excellent' : stats.avgQuality >= 60 ? 'good' : 'fair'} sleep. ${stats.avgQuality < 75 ? 'Consider establishing a consistent bedtime routine to improve quality.' : 'Keep up the great sleep habits!'}`
                  : 'Log your sleep quality daily to receive personalized quality insights.'}
              </p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-2">Personalized Recommendations</h3>
              <p className="text-white/70">
                {sleepData.length > 5 
                  ? 'Click "Get AI Analysis" on the Home page to receive detailed, personalized recommendations based on your sleep patterns.'
                  : 'Track your sleep for at least 5 days to unlock personalized AI recommendations.'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default UserData;
