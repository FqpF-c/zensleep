import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSleepLogs, addSleepLog, deleteSleepLog } from '../services/firestoreService';
import { Plus, Calendar, Clock, Trash2, Upload, Moon, Star, FileText } from 'lucide-react';

const LogsPage = () => {
  const { currentUser } = useAuth();
  const [logs, setLogs] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [newLog, setNewLog] = useState({
    date: new Date().toISOString().split('T')[0],
    hours: '',
    quality: 'good',
    notes: '',
  });

  useEffect(() => {
    if (currentUser) {
      fetchLogs();
    }
  }, [currentUser]);

  const fetchLogs = async () => {
    try {
      console.log('🔍 Fetching logs for user:', currentUser.uid);
      const logsData = await getSleepLogs(currentUser.uid);
      console.log('✅ Logs loaded:', logsData.length);
      setLogs(logsData);
    } catch (error) {
      console.warn('⚠️ Error fetching logs (offline mode):', error.message);
      // getSleepLogs already handles offline mode and returns cached data
      const logsData = await getSleepLogs(currentUser.uid);
      setLogs(logsData);
    }
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    
    try {
      await addSleepLog(currentUser.uid, {
        date: newLog.date,
        hours: parseFloat(newLog.hours),
        quality: newLog.quality,
        notes: newLog.notes,
      });

      setNewLog({
        date: new Date().toISOString().split('T')[0],
        hours: '',
        quality: 'good',
        notes: '',
      });
      setShowAddModal(false);
      fetchLogs();
    } catch (error) {
      console.error('Error adding log:', error);
    }
  };

  const handleDeleteLog = async (logId) => {
    try {
      await deleteSleepLog(currentUser.uid, logId);
      fetchLogs();
    } catch (error) {
      console.error('Error deleting log:', error);
    }
  };

  const handleCSVUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    setUploadStatus('Processing CSV...');

    try {
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
      
      let successCount = 0;
      let errorCount = 0;

      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;

        const values = lines[i].split(',').map(v => v.trim());
        const row = {};
        headers.forEach((header, index) => {
          row[header] = values[index];
        });

        const dateValue = row.date || row.Date || row.DATE || row.day || row.Day;
        const hoursValue = row.hours || row.Hours || row.HOURS || row.sleep || row.Sleep || row.duration || row.Duration;
        const qualityValue = row.quality || row.Quality || row.QUALITY || row.rating || row.Rating;
        const notesValue = row.notes || row.Notes || row.NOTES || row.comments || row.Comments || '';

        if (dateValue && hoursValue) {
          try {
            let parsedDate;
            if (dateValue.includes('/')) {
              const parts = dateValue.split('/');
              if (parts.length === 3) {
                const month = parts[0].padStart(2, '0');
                const day = parts[1].padStart(2, '0');
                const year = parts[2].length === 2 ? '20' + parts[2] : parts[2];
                parsedDate = `${year}-${month}-${day}`;
              }
            } else if (dateValue.includes('-')) {
              parsedDate = dateValue;
            } else {
              parsedDate = new Date(dateValue).toISOString().split('T')[0];
            }

            const hours = parseFloat(hoursValue);
            if (isNaN(hours) || hours < 0 || hours > 24) continue;

            let quality = 'good';
            if (qualityValue) {
              const q = qualityValue.toLowerCase();
              if (q.includes('exc') || q.includes('great') || q === 'a' || q === '5') quality = 'excellent';
              else if (q.includes('good') || q === 'b' || q === '4') quality = 'good';
              else if (q.includes('fair') || q.includes('ok') || q === 'c' || q === '3') quality = 'fair';
              else if (q.includes('poor') || q.includes('bad') || q === 'd' || q === '2' || q === '1') quality = 'poor';
            }

            await addSleepLog(currentUser.uid, {
              date: parsedDate,
              hours: hours,
              quality: quality,
              notes: notesValue,
            });

            successCount++;
          } catch (err) {
            errorCount++;
            console.error('Error processing row:', err);
          }
        }
      }

      setUploadStatus(`✓ Uploaded ${successCount} logs successfully!${errorCount > 0 ? ` (${errorCount} failed)` : ''}`);
      fetchLogs();
      
      setTimeout(() => {
        setUploadStatus('');
      }, 5000);
    } catch (error) {
      console.error('Error parsing CSV:', error);
      setUploadStatus('✗ Error parsing CSV file. Please check the format.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const getQualityColor = (quality) => {
    const colors = {
      excellent: 'from-green-500 to-emerald-500',
      good: 'from-blue-500 to-cyan-500',
      fair: 'from-yellow-500 to-orange-500',
      poor: 'from-red-500 to-pink-500',
    };
    return colors[quality] || 'from-gray-500 to-gray-600';
  };

  const getQualityBadgeClasses = (quality) => {
    const qualityLower = quality?.toLowerCase();
    if (qualityLower === 'excellent') {
      return 'bg-green-500/20 text-green-300 border-green-500/50';
    } else if (qualityLower === 'good') {
      return 'bg-blue-500/20 text-blue-300 border-blue-500/50';
    } else if (qualityLower === 'fair') {
      return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50';
    }
    return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/50';
  };

  return (
    <>
    <div className="min-h-screen bg-zinc-950 text-white p-8 ml-72">
      {/* Page Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold">Sleep Logs</h1>
        <p className="text-zinc-400 mt-2">Your nightly sleep records and detailed analysis</p>
      </motion.div>

      {/* Action Buttons */}
      <div className="flex gap-3 mb-8">
        <motion.label
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-3 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-xl text-white font-semibold shadow-lg flex items-center gap-2 cursor-pointer transition-all"
        >
          <Upload className="w-5 h-5" />
          {uploading ? 'Uploading...' : 'Import CSV'}
          <input
            type="file"
            accept=".csv"
            onChange={handleCSVUpload}
            disabled={uploading}
            className="hidden"
          />
        </motion.label>

        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold shadow-lg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Log
        </motion.button>
      </div>

      {uploadStatus && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-6 p-4 rounded-xl border ${
            uploadStatus.includes('✓')
              ? 'bg-green-500/20 border-green-500/50 text-green-300'
              : 'bg-red-500/20 border-red-500/50 text-red-300'
          }`}
        >
          {uploadStatus}
        </motion.div>
      )}

      {/* Sleep Logs List */}
      <div className="space-y-4">
        {logs.map((log, index) => {
          const dateObj = (() => {
            if (log.date && typeof log.date === 'string' && log.date.includes('-')) {
              const parts = log.date.split('-');
              return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            }
            return new Date(log.date);
          })();

          const deepSleep = log.deepSleep || (log.hours * 0.3);
          const remSleep = log.remSleep || (log.hours * 0.25);
          const qualityScore = log.qualityScore || (log.quality === 'excellent' ? 92 : log.quality === 'good' ? 85 : log.quality === 'fair' ? 70 : 50);

          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors relative group"
            >
              <button
                onClick={() => handleDeleteLog(log.id)}
                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-red-500/20 rounded-lg hover:bg-red-500/30"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
              </button>

              <div className="pt-6 px-6 pb-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Section 1 - Date and Quality (3 columns) */}
                  <div className="md:col-span-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-purple-500/20 rounded-lg mt-1">
                        <Moon className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-zinc-100">
                          {dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </h3>
                        <p className="text-sm text-zinc-500">
                          {dateObj.toLocaleDateString('en-US', { weekday: 'long' })}
                        </p>
                        <div className={`inline-block px-3 py-1 rounded-lg text-xs border mt-2 ${getQualityBadgeClasses(log.quality)}`}>
                          {log.quality?.charAt(0).toUpperCase() + log.quality?.slice(1) || 'Good'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2 - Duration and Times (4 columns) */}
                  <div className="md:col-span-4">
                    <div className="space-y-3">
                      {/* Duration Row */}
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-zinc-500" />
                        <span className="text-sm text-zinc-400">Duration:</span>
                        <span className="text-purple-300 font-semibold">{log.hours?.toFixed(1) || 0} hrs</span>
                      </div>

                      {/* Times Row */}
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-zinc-500">Bedtime: </span>
                          <span className="text-zinc-300">
                            {log.startTime 
                              ? new Date(log.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                              : log.bedtime || '10:30 PM'}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-500">Wake: </span>
                          <span className="text-zinc-300">
                            {log.endTime 
                              ? new Date(log.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                              : log.wakeup || '6:15 AM'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 3 - Sleep Stages (3 columns) */}
                  <div className="md:col-span-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-indigo-400" />
                      <span className="text-sm text-zinc-400">Sleep Stages</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Deep Sleep:</span>
                        <span className="text-indigo-300 font-semibold">{deepSleep.toFixed(1)} hrs</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">REM Sleep:</span>
                        <span className="text-blue-300 font-semibold">{remSleep.toFixed(1)} hrs</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Quality Score:</span>
                        <span className="text-green-300 font-semibold">{qualityScore}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Section 4 - Notes (2 columns) */}
                  <div className="md:col-span-2">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-zinc-500" />
                      <span className="text-sm text-zinc-400">Notes</span>
                    </div>
                    <p className="text-sm text-zinc-500 line-clamp-3">
                      {log.notes || 'No notes recorded.'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {logs.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="text-6xl mb-4">😴</div>
          <h3 className="text-2xl font-bold mb-2 text-zinc-100">No sleep logs yet</h3>
          <p className="text-zinc-400">Start tracking your sleep by adding your first log</p>
        </motion.div>
      )}
    </div>

    {showAddModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 rounded-xl border border-zinc-800 p-8 max-w-md w-full"
          >
            <h2 className="text-3xl font-bold text-zinc-100 mb-6">Add Sleep Log</h2>
            
            <form onSubmit={handleAddLog} className="space-y-4">
              <div>
                <label className="block text-zinc-400 text-sm mb-2">Date</label>
                <input
                  type="date"
                  value={newLog.date}
                  onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-400 text-sm mb-2">Hours of Sleep</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={newLog.hours}
                  onChange={(e) => setNewLog({ ...newLog, hours: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="7.5"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-400 text-sm mb-2">Sleep Quality</label>
                <select
                  value={newLog.quality}
                  onChange={(e) => setNewLog({ ...newLog, quality: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="excellent" className="bg-zinc-900">Excellent</option>
                  <option value="good" className="bg-zinc-900">Good</option>
                  <option value="fair" className="bg-zinc-900">Fair</option>
                  <option value="poor" className="bg-zinc-900">Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 text-sm mb-2">Notes (Optional)</label>
                <textarea
                  value={newLog.notes}
                  onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-xl text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
                  placeholder="How did you feel?"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 bg-zinc-800/50 rounded-xl text-zinc-100 font-semibold hover:bg-zinc-800 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Add Log
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </>
  );
};

export default LogsPage;
