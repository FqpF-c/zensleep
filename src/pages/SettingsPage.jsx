import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { Save, Bell, Volume2, Target, User } from 'lucide-react';

const SettingsPage = () => {
  const { currentUser, userProfile } = useAuth();
  const [settings, setSettings] = useState({
    name: 'Alex Johnson',
    email: 'alex@example.com',
    age: 28,
    timezone: 'pst',
    sleepSound: 'rain',
    audioVolume: [75],
    alarmSound: 'gentle',
    targetHours: '8',
    bedtime: '22:30',
    wakeTime: '06:30',
    consistencyGoal: '90',
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [bedtimeReminder, setBedtimeReminder] = useState(true);
  const [wakeupAlarm, setWakeupAlarm] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);
  const [settingsId, setSettingsId] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setSettings(prev => ({
        ...prev,
        email: currentUser.email || prev.email
      }));
      fetchSettings();
    }
  }, [currentUser]);

  const fetchSettings = async () => {
    try {
      const settingsRef = collection(db, 'userSettings');
      const q = query(settingsRef, where('userId', '==', currentUser.uid));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        const data = doc.data();
        setSettingsId(doc.id);
        setSettings({
          name: data.name || 'Alex Johnson',
          email: data.email || currentUser?.email || 'alex@example.com',
          age: data.age || 28,
          timezone: data.timezone || 'pst',
          sleepSound: data.sleepSound || 'rain',
          audioVolume: data.audioVolume || [75],
          alarmSound: data.alarmSound || 'gentle',
          targetHours: data.targetHours || '8',
          bedtime: data.bedtime || '22:30',
          wakeTime: data.wakeTime || '06:30',
          consistencyGoal: data.consistencyGoal || '90',
        });
        setNotificationsEnabled(data.notificationsEnabled !== undefined ? data.notificationsEnabled : true);
        setBedtimeReminder(data.bedtimeReminder !== undefined ? data.bedtimeReminder : true);
        setWakeupAlarm(data.wakeupAlarm !== undefined ? data.wakeupAlarm : true);
        setWeeklyReport(data.weeklyReport !== undefined ? data.weeklyReport : true);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSave = async () => {
    try {
      const settingsData = {
        userId: currentUser.uid,
        ...settings,
        notificationsEnabled,
        bedtimeReminder,
        wakeupAlarm,
        weeklyReport,
        updatedAt: new Date().toISOString(),
      };

      if (settingsId) {
        await updateDoc(doc(db, 'userSettings', settingsId), settingsData);
      } else {
        const docRef = await addDoc(collection(db, 'userSettings'), settingsData);
        setSettingsId(docRef.id);
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8 ml-72">
      {/* Page Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold">Settings</h1>
        <p className="text-zinc-400 mt-2">Customize your ZenSleep experience</p>
      </motion.div>

      {/* Content Container */}
      <div className="max-w-4xl space-y-6">
        {/* Profile Information Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2 mb-6">
            <User className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-semibold text-zinc-100">Profile Information</h2>
          </div>

          {/* Card Content */}
          <div className="space-y-6">
            {/* Row 1 - Name and Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Field 1 - Full Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm text-zinc-300">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={settings.name}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Field 2 - Email */}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm text-zinc-300">Email</label>
                <input
                  id="email"
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  placeholder="email@example.com"
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Row 2 - Age and Timezone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Field 1 - Age */}
              <div className="space-y-2">
                <label htmlFor="age" className="block text-sm text-zinc-300">Age</label>
                <input
                  id="age"
                  type="number"
                  value={settings.age}
                  onChange={(e) => setSettings({ ...settings, age: parseInt(e.target.value) || 0 })}
                  placeholder="25"
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Field 2 - Timezone */}
              <div className="space-y-2">
                <label htmlFor="timezone" className="block text-sm text-zinc-300">Timezone</label>
                <select
                  id="timezone"
                  value={settings.timezone}
                  onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="est" className="bg-zinc-800">Eastern (EST)</option>
                  <option value="cst" className="bg-zinc-800">Central (CST)</option>
                  <option value="mst" className="bg-zinc-800">Mountain (MST)</option>
                  <option value="pst" className="bg-zinc-800">Pacific (PST)</option>
                </select>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Audio Preferences Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2 mb-6">
            <Volume2 className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-semibold text-zinc-100">Audio Preferences</h2>
          </div>

          {/* Card Content */}
          <div className="space-y-6">
            {/* Field 1 - Sleep Sound */}
            <div className="space-y-2">
              <label htmlFor="sleep-sound" className="block text-sm text-zinc-300">Sleep Sound</label>
              <select
                id="sleep-sound"
                value={settings.sleepSound}
                onChange={(e) => setSettings({ ...settings, sleepSound: e.target.value })}
                className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="rain" className="bg-zinc-800">Rain Sounds</option>
                <option value="ocean" className="bg-zinc-800">Ocean Waves</option>
                <option value="forest" className="bg-zinc-800">Forest Ambience</option>
                <option value="white-noise" className="bg-zinc-800">White Noise</option>
                <option value="meditation" className="bg-zinc-800">Meditation Music</option>
                <option value="none" className="bg-zinc-800">None</option>
              </select>
            </div>

            {/* Field 2 - Volume Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="volume" className="block text-sm text-zinc-300">Volume</label>
                <span className="text-purple-400 font-semibold">{settings.audioVolume[0]}%</span>
              </div>
              <input
                id="volume"
                type="range"
                min="0"
                max="100"
                step="1"
                value={settings.audioVolume[0]}
                onChange={(e) => setSettings({ ...settings, audioVolume: [parseInt(e.target.value)] })}
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500 py-4"
              />
            </div>

            {/* Field 3 - Alarm Sound */}
            <div className="space-y-2">
              <label htmlFor="alarm-sound" className="block text-sm text-zinc-300">Alarm Sound</label>
              <select
                id="alarm-sound"
                value={settings.alarmSound}
                onChange={(e) => setSettings({ ...settings, alarmSound: e.target.value })}
                className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="gentle" className="bg-zinc-800">Gentle Chimes</option>
                <option value="birds" className="bg-zinc-800">Birds Chirping</option>
                <option value="classic" className="bg-zinc-800">Classic Alarm</option>
                <option value="nature" className="bg-zinc-800">Nature Sounds</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Sleep Goals Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2 mb-6">
            <Target className="w-5 h-5 text-green-400" />
            <h2 className="text-xl font-semibold text-zinc-100">Sleep Goals</h2>
          </div>

          {/* Card Content */}
          <div className="space-y-4">
            {/* Row 1 - Target Hours and Bedtime */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Field 1 - Target Sleep Hours */}
              <div className="space-y-2">
                <label htmlFor="target-hours" className="block text-sm text-zinc-300">Target Sleep Hours</label>
                <select
                  id="target-hours"
                  value={settings.targetHours}
                  onChange={(e) => setSettings({ ...settings, targetHours: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="6" className="bg-zinc-800">6 hours</option>
                  <option value="7" className="bg-zinc-800">7 hours</option>
                  <option value="8" className="bg-zinc-800">8 hours</option>
                  <option value="9" className="bg-zinc-800">9 hours</option>
                </select>
              </div>

              {/* Field 2 - Target Bedtime */}
              <div className="space-y-2">
                <label htmlFor="bedtime-goal" className="block text-sm text-zinc-300">Target Bedtime</label>
                <input
                  id="bedtime-goal"
                  type="time"
                  value={settings.bedtime}
                  onChange={(e) => setSettings({ ...settings, bedtime: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Row 2 - Wake Time and Consistency */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Field 1 - Target Wake Time */}
              <div className="space-y-2">
                <label htmlFor="wakeup-goal" className="block text-sm text-zinc-300">Target Wake Time</label>
                <input
                  id="wakeup-goal"
                  type="time"
                  value={settings.wakeTime}
                  onChange={(e) => setSettings({ ...settings, wakeTime: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Field 2 - Consistency Goal */}
              <div className="space-y-2">
                <label htmlFor="consistency-goal" className="block text-sm text-zinc-300">Consistency Goal</label>
                <select
                  id="consistency-goal"
                  value={settings.consistencyGoal}
                  onChange={(e) => setSettings({ ...settings, consistencyGoal: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="70" className="bg-zinc-800">70% - Beginner</option>
                  <option value="80" className="bg-zinc-800">80% - Intermediate</option>
                  <option value="90" className="bg-zinc-800">90% - Advanced</option>
                  <option value="95" className="bg-zinc-800">95% - Expert</option>
                </select>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Notifications Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2 mb-6">
            <Bell className="w-5 h-5 text-yellow-400" />
            <h2 className="text-xl font-semibold text-zinc-100">Notifications</h2>
          </div>

          {/* Card Content */}
          <div className="space-y-4">
            {/* Toggle 1 - Enable Notifications */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-zinc-300">Enable Notifications</div>
                <div className="text-xs text-zinc-500">Receive all app notifications</div>
              </div>
              <button
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`relative w-14 h-7 rounded-full transition-all ${
                  notificationsEnabled ? 'bg-purple-500' : 'bg-zinc-700'
                }`}
              >
                <motion.div
                  className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-lg"
                  animate={{ x: notificationsEnabled ? 28 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>

            {/* Toggle 2 - Bedtime Reminder */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-zinc-300">Bedtime Reminder</div>
                <div className="text-xs text-zinc-500">Get notified 30 minutes before bedtime</div>
              </div>
              <button
                onClick={() => setBedtimeReminder(!bedtimeReminder)}
                className={`relative w-14 h-7 rounded-full transition-all ${
                  bedtimeReminder ? 'bg-purple-500' : 'bg-zinc-700'
                }`}
              >
                <motion.div
                  className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-lg"
                  animate={{ x: bedtimeReminder ? 28 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>

            {/* Toggle 3 - Wake-up Alarm */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-zinc-300">Wake-up Alarm</div>
                <div className="text-xs text-zinc-500">Morning alarm at your target wake time</div>
              </div>
              <button
                onClick={() => setWakeupAlarm(!wakeupAlarm)}
                className={`relative w-14 h-7 rounded-full transition-all ${
                  wakeupAlarm ? 'bg-purple-500' : 'bg-zinc-700'
                }`}
              >
                <motion.div
                  className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-lg"
                  animate={{ x: wakeupAlarm ? 28 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>

            {/* Toggle 4 - Weekly Sleep Report */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-zinc-300">Weekly Sleep Report</div>
                <div className="text-xs text-zinc-500">Get a summary every Sunday</div>
              </div>
              <button
                onClick={() => setWeeklyReport(!weeklyReport)}
                className={`relative w-14 h-7 rounded-full transition-all ${
                  weeklyReport ? 'bg-purple-500' : 'bg-zinc-700'
                }`}
              >
                <motion.div
                  className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-lg"
                  animate={{ x: weeklyReport ? 28 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex justify-end"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/30 flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            {saved ? '✓ Saved!' : 'Save Changes'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsPage;
