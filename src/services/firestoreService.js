import { collection, doc, addDoc, getDocs, deleteDoc, query, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export const addSleepLog = async (userId, logData) => {
  try {
    const logsRef = collection(db, 'users', userId, 'sleepLogs');
    const logDataWithTimestamp = {
      ...logData,
      createdAt: new Date().toISOString(),
    };
    const docRef = await addDoc(logsRef, logDataWithTimestamp);
    
    // Update localStorage cache
    const cachedLogs = localStorage.getItem(`sleepLogs_${userId}`);
    const logs = cachedLogs ? JSON.parse(cachedLogs) : [];
    logs.unshift({ id: docRef.id, ...logDataWithTimestamp });
    localStorage.setItem(`sleepLogs_${userId}`, JSON.stringify(logs));
    
    return docRef.id;
  } catch (error) {
    console.warn('⚠️ Error adding sleep log (offline mode):', error.message);
    // Store in localStorage as pending write
    const pendingLogs = JSON.parse(localStorage.getItem(`pendingSleepLogs_${userId}`) || '[]');
    const tempId = `temp_${Date.now()}`;
    pendingLogs.push({ id: tempId, ...logData, createdAt: new Date().toISOString() });
    localStorage.setItem(`pendingSleepLogs_${userId}`, JSON.stringify(pendingLogs));
    
    // Also add to cache for immediate display
    const cachedLogs = localStorage.getItem(`sleepLogs_${userId}`);
    const logs = cachedLogs ? JSON.parse(cachedLogs) : [];
    logs.unshift({ id: tempId, ...logData, createdAt: new Date().toISOString() });
    localStorage.setItem(`sleepLogs_${userId}`, JSON.stringify(logs));
    
    return tempId;
  }
};

export const getSleepLogs = async (userId) => {
  try {
    const logsRef = collection(db, 'users', userId, 'sleepLogs');
    const snapshot = await getDocs(logsRef);
    
    const logs = [];
    snapshot.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    
    // Sort by newest first - prioritize createdAt, then startTime, then date
    logs.sort((a, b) => {
      // Get the most reliable timestamp for each log
      const getTimestamp = (log) => {
        if (log.createdAt) return new Date(log.createdAt).getTime();
        if (log.startTime) return new Date(log.startTime).getTime();
        if (log.date) {
          // Handle date string format (YYYY-MM-DD)
          if (typeof log.date === 'string' && log.date.includes('-')) {
            return new Date(log.date).getTime();
          }
          return new Date(log.date).getTime();
        }
        return 0; // Fallback for logs without date
      };
      
      const timeA = getTimestamp(a);
      const timeB = getTimestamp(b);
      
      // Sort descending (newest first)
      return timeB - timeA;
    });
    
    // Cache logs to localStorage for offline access
    localStorage.setItem(`sleepLogs_${userId}`, JSON.stringify(logs));
    
    return logs;
  } catch (error) {
    console.warn('⚠️ Error fetching sleep logs (offline mode):', error.message);
    // Try to load from localStorage cache
    const cachedLogs = localStorage.getItem(`sleepLogs_${userId}`);
    if (cachedLogs) {
      try {
        const logs = JSON.parse(cachedLogs);
        console.log('✅ Loaded sleep logs from cache');
        return logs;
      } catch (e) {
        console.warn('Failed to parse cached logs');
        return [];
      }
    }
    return [];
  }
};

export const deleteSleepLog = async (userId, logId) => {
  try {
    const logRef = doc(db, 'users', userId, 'sleepLogs', logId);
    await deleteDoc(logRef);
  } catch (error) {
    console.error('Error deleting sleep log:', error);
    throw error;
  }
};


export const saveAIAnalysis = async (userId, analysisData) => {
  try {
    console.log('💾 Saving AI analysis to: users/' + userId + '/analysisRequests');
    console.log('📝 Analysis data:', analysisData);
    const analysisRef = collection(db, 'users', userId, 'analysisRequests');
    const analysisWithTimestamp = {
      ...analysisData,
      createdAt: new Date().toISOString(),
    };
    const docRef = await addDoc(analysisRef, analysisWithTimestamp);
    console.log('✅ Analysis saved with ID:', docRef.id);
    
    // Cache latest analysis
    const latest = { id: docRef.id, ...analysisWithTimestamp };
    localStorage.setItem(`latestAnalysis_${userId}`, JSON.stringify(latest));
    
    return docRef.id;
  } catch (error) {
    console.warn('⚠️ Error saving AI analysis (offline mode):', error.message);
    // Store in localStorage as pending
    const tempId = `temp_${Date.now()}`;
    const latest = { id: tempId, ...analysisData, createdAt: new Date().toISOString() };
    localStorage.setItem(`latestAnalysis_${userId}`, JSON.stringify(latest));
    localStorage.setItem(`pendingAnalysis_${userId}`, JSON.stringify(latest));
    return tempId;
  }
};

export const getLatestAIAnalysis = async (userId) => {
  try {
    console.log('🔍 Fetching AI analysis from: users/' + userId + '/analysisRequests');
    const analysisRef = collection(db, 'users', userId, 'analysisRequests');
    const snapshot = await getDocs(analysisRef);
    
    console.log('📊 Found', snapshot.size, 'analysis documents');
    
    if (snapshot.empty) {
      console.log('⚠️ No AI analysis found for this user');
      // Try cache
      const cached = localStorage.getItem(`latestAnalysis_${userId}`);
      return cached ? JSON.parse(cached) : null;
    }
    
    const analyses = [];
    snapshot.forEach((doc) => {
      console.log('📄 Analysis doc:', doc.id, doc.data());
      analyses.push({ id: doc.id, ...doc.data() });
    });
    
    analyses.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return dateB - dateA;
    });
    
    const latest = analyses[0];
    // Cache latest analysis
    localStorage.setItem(`latestAnalysis_${userId}`, JSON.stringify(latest));
    
    console.log('✅ Returning latest analysis:', latest);
    return latest;
  } catch (error) {
    console.warn('⚠️ Error fetching AI analysis (offline mode):', error.message);
    // Try to load from cache
    const cached = localStorage.getItem(`latestAnalysis_${userId}`);
    if (cached) {
      try {
        const analysis = JSON.parse(cached);
        console.log('✅ Loaded AI analysis from cache');
        return analysis;
      } catch (e) {
        console.warn('Failed to parse cached analysis');
        return null;
      }
    }
    return null;
  }
};

export const getAllAIAnalyses = async (userId) => {
  try {
    const analysisRef = collection(db, 'users', userId, 'analysisRequests');
    const snapshot = await getDocs(analysisRef);
    
    const analyses = [];
    snapshot.forEach((doc) => {
      analyses.push({ id: doc.id, ...doc.data() });
    });
    
    analyses.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return dateB - dateA;
    });
    
    return analyses;
  } catch (error) {
    console.error('Error fetching all AI analyses:', error);
    throw error;
  }
};


export const getUserMetadata = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      return userDoc.data();
    }
    return null;
  } catch (error) {
    console.error('Error fetching user metadata:', error);
    throw error;
  }
};

export const setUserMetadata = async (userId, metadata) => {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, metadata, { merge: true });
  } catch (error) {
    console.error('Error setting user metadata:', error);
    throw error;
  }
};

export const saveSensorData = async (userId, sensorData) => {
  try {
    const sensorRef = collection(db, 'users', userId, 'sensorData');
    const docRef = await addDoc(sensorRef, {
      ...sensorData,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error saving sensor data:', error);
    throw error;
  }
};
