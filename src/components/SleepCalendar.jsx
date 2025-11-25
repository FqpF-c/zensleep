import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSleepLogs } from '../services/firestoreService';

const SleepCalendar = () => {
  const { currentUser } = useAuth();
  const [sleepData, setSleepData] = useState({});
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchSleepLogs();
    }
  }, [currentUser, currentMonth]);

  const fetchSleepLogs = async () => {
    try {
      setLoading(true);
      console.log('📅 Calendar: Fetching sleep logs for user:', currentUser.uid);
      const allLogs = await getSleepLogs(currentUser.uid);
      console.log('📅 Calendar: Received', allLogs.length, 'logs (may include cached data if offline)');
      
      const logs = {};
      allLogs.forEach((data) => {
        // Handle both ISO date strings and date objects
        let dateStr;
        if (data.date) {
          // Parse the date string properly to avoid timezone issues
          if (typeof data.date === 'string' && data.date.includes('-')) {
            const parts = data.date.split('-');
            
            // Check if it's DD-MM-YYYY or YYYY-MM-DD format
            let dateObj;
            if (parts[0].length === 4) {
              // YYYY-MM-DD format
              dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            } else {
              // DD-MM-YYYY format - reorder to YYYY-MM-DD
              dateObj = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
            }
            dateStr = dateObj.toDateString();
          } else {
            dateStr = new Date(data.date).toDateString();
          }
          logs[dateStr] = data.quality;
          console.log('📅 Mapped:', data.date, '→', dateStr, '→', data.quality);
        }
      });
      
      console.log('📅 Calendar: Total dates mapped:', Object.keys(logs).length);
      console.log('📅 Calendar data:', logs);
      setSleepData(logs);
      setLoading(false);
    } catch (error) {
      console.warn('⚠️ Calendar: Error fetching sleep logs (offline mode):', error.message);
      // getSleepLogs already handles offline mode, but if it still fails, show empty calendar
      setLoading(false);
    }
  };

  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getQualityColor = (quality) => {
    const colors = {
      excellent: 'bg-gradient-to-br from-green-400 to-emerald-500',
      good: 'bg-gradient-to-br from-blue-400 to-cyan-500',
      fair: 'bg-gradient-to-br from-yellow-400 to-orange-500',
      poor: 'bg-gradient-to-br from-red-400 to-pink-500',
    };
    return colors[quality?.toLowerCase()] || 'bg-white/5';
  };

  const days = getDaysInMonth();
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-transparent w-full max-w-md mx-auto"
    >
      <div className="mb-2">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-zinc-100">
            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => {
                const newDate = new Date(currentMonth);
                newDate.setMonth(newDate.getMonth() - 1);
                setCurrentMonth(newDate);
              }}
              className="px-1.5 py-0.5 bg-zinc-800/50 rounded text-white hover:bg-zinc-700 transition-all text-[10px]"
            >
              ←
            </button>
            <button
              onClick={() => {
                const newDate = new Date(currentMonth);
                newDate.setMonth(newDate.getMonth() + 1);
                setCurrentMonth(newDate);
              }}
              className="px-1.5 py-0.5 bg-zinc-800/50 rounded text-white hover:bg-zinc-700 transition-all text-[10px]"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-white/70">Loading calendar...</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-7 gap-0.5 mb-1">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-zinc-400 text-[11px] font-medium">
                {day.slice(0, 2)}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
        {days.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="h-8" />;
          }

          const dateStr = day.toDateString();
          const quality = sleepData[dateStr];
          const isToday = day.toDateString() === new Date().toDateString();
          
          // Debug: Log when we're checking dates
          if (index === 0) {
            console.log('📅 Checking calendar dates. Current month:', currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
            console.log('📅 First day to check:', dateStr);
            console.log('📅 Available dates in sleepData:', Object.keys(sleepData));
          }

          return (
            <motion.div
              key={dateStr}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              className={`
                h-8 rounded sm:rounded-md flex items-center justify-center cursor-pointer
                transition-colors duration-200 relative
                ${quality ? getQualityColor(quality) : 'bg-zinc-800/30 hover:bg-zinc-800/50'}
                ${isToday ? 'ring-1 ring-purple-400' : ''}
              `}
            >
              <span className="text-[11px] text-white font-medium leading-none">{day.getDate()}</span>
            </motion.div>
          );
        })}
          </div>

          <div className="mt-2 flex items-center justify-center gap-3 text-[10px]">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-zinc-400">Good Sleep (7-9 hrs)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              <span className="text-zinc-400">Fair (5-7 hrs)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-zinc-400">Poor (&lt;5 hrs)</span>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default SleepCalendar;
