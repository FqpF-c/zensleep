import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Moon, Zap, AlertTriangle, Play, Link, Gauge, Clock, X, Square, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSleepTracking } from '../context/SleepTrackingContext';
import { db } from '../firebase/firebaseConfig';
import { collection, addDoc } from 'firebase/firestore';
import { sendSensorDataToWebhook, formatSensorData } from '../services/webhookService';

export default function BandDemo() {
  // Initialize events as empty - only load if sleep tracking is active
  const [events, setEvents] = useState([]);
  const [currentStatus, setCurrentStatus] = useState('resting');
  const [accelValue, setAccelValue] = useState(1.0);
  const [gyroValue, setGyroValue] = useState(0);
  const [connectionError, setConnectionError] = useState('');
  const [webhookURL, setWebhookURL] = useState('');
  const [webhookEnabled, setWebhookEnabled] = useState(false);
  const [sensorData, setSensorData] = useState({ ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0 });
  const [webhookStatus, setWebhookStatus] = useState({ success: null, message: '' });
  const webhookIntervalRef = useRef(null);
  
  // Baseline tracking for movement detection
  const baselineRef = useRef({ ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0 });
  const baselineSamplesRef = useRef([]);
  const lastReadingRef = useRef({ ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0, time: Date.now() });
  const lastProcessingRef = useRef(0);
  const isCalibratingRef = useRef(true);
  const calibrationStartTimeRef = useRef(Date.now());
  
  const [isResting, setIsResting] = useState(true);
  const [isTracking, setIsTracking] = useState(false);
  const [sleepMovements, setSleepMovements] = useState([]);
  const [disturbedPeriods, setDisturbedPeriods] = useState([]);
  const [sleepSummary, setSleepSummary] = useState(null);
  
  const [showGoodSleepPrompt, setShowGoodSleepPrompt] = useState(false);
  const [promptCountdown, setPromptCountdown] = useState(10);
  const promptTimeoutRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const showGoodSleepPromptRef = useRef(false);
  
  const { currentUser } = useAuth();
  const { 
    startSleepTracking, 
    stopSleepTracking, 
    openGoodSleepMode, 
    isSleeping: globalIsSleeping,
    isSleepingRef: globalIsSleepingRef,
    sleepStartTime: globalSleepStartTime,
    portRef,
    readerRef,
    arduinoConnected,
    dataCallbackRef,
    readSerialData,
    connectionType
  } = useSleepTracking();
  
  // Use global state for sleep tracking
  const isSleeping = globalIsSleeping;
  const sleepStartTime = globalSleepStartTime;
  const isSleepingRef = globalIsSleepingRef;
  
  const movementWindowRef = useRef([]);

  // Sync local tracking state with global state
  useEffect(() => {
    if (globalIsSleeping && globalSleepStartTime) {
      setIsTracking(true);
      // Only load movement data if it belongs to the current session
      const savedState = localStorage.getItem('bandDemoState');
      if (savedState) {
        try {
          const parsed = JSON.parse(savedState);
          // Only load movements if they belong to the current session (check by sleepStartTime)
          const savedSleepStartTime = parsed.sleepStartTime;
          if (savedSleepStartTime && savedSleepStartTime === globalSleepStartTime) {
            if (parsed.sleepMovements) {
              setSleepMovements(parsed.sleepMovements || []);
            }
            if (parsed.disturbedPeriods) {
              setDisturbedPeriods(parsed.disturbedPeriods || []);
            }
            if (parsed.movementWindow) {
              movementWindowRef.current = parsed.movementWindow || [];
            }
            // Only load events if sleep tracking is active
            if (parsed.events && Array.isArray(parsed.events) && parsed.events.length > 0) {
              setEvents(parsed.events);
            }
          } else {
            // Clear movements if they don't belong to current session
            setSleepMovements([]);
            setDisturbedPeriods([]);
            movementWindowRef.current = [];
            setEvents([]);
          }
        } catch (error) {
          console.error('Error loading saved movement data:', error);
        }
      }
    } else {
      setIsTracking(false);
      // Clear events and movements when sleep tracking stops
      setEvents([]);
      setSleepMovements([]);
      setDisturbedPeriods([]);
      movementWindowRef.current = [];
    }
  }, [globalIsSleeping, globalSleepStartTime]);

  // Load movement data on mount - only if sleep tracking is active and matches current session
  useEffect(() => {
    // Only load data if sleep tracking is currently active
    if (!globalIsSleeping || !globalSleepStartTime) {
      // Clear events and movements if sleep tracking is not active
      setEvents([]);
      setSleepMovements([]);
      setDisturbedPeriods([]);
      movementWindowRef.current = [];
      return;
    }
    
    const savedState = localStorage.getItem('bandDemoState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Only load movements if they belong to the current session
        const savedSleepStartTime = parsed.sleepStartTime;
        if (savedSleepStartTime && savedSleepStartTime === globalSleepStartTime) {
          if (parsed.sleepMovements) {
            setSleepMovements(parsed.sleepMovements || []);
          }
          if (parsed.disturbedPeriods) {
            setDisturbedPeriods(parsed.disturbedPeriods || []);
          }
          if (parsed.movementWindow) {
            movementWindowRef.current = parsed.movementWindow || [];
          }
          // Only load events if sleep tracking is active
          if (parsed.events && Array.isArray(parsed.events) && parsed.events.length > 0) {
            setEvents(parsed.events);
          }
        } else {
          // Clear if session doesn't match
          setSleepMovements([]);
          setDisturbedPeriods([]);
          movementWindowRef.current = [];
          setEvents([]);
        }
      } catch (error) {
        console.error('Error loading saved movement data:', error);
      }
    }
  }, [globalIsSleeping, globalSleepStartTime]);

  // Load saved webhook URL from localStorage
  useEffect(() => {
    const savedURL = localStorage.getItem('bandDemoWebhookURL');
    if (savedURL) {
      setWebhookURL(savedURL);
    }
  }, []);

  // Save webhook URL to localStorage
  useEffect(() => {
    if (webhookURL) {
      localStorage.setItem('bandDemoWebhookURL', webhookURL);
    }
  }, [webhookURL]);

  // Define parseArduinoData first
  const parseArduinoData = (data) => {
    // Try to parse as JSON (from WiFi connection)
    try {
      const jsonData = JSON.parse(data);
      if (jsonData.ax !== undefined && jsonData.ay !== undefined && jsonData.az !== undefined) {
        const currentReading = {
          ax: jsonData.ax || 0,
          ay: jsonData.ay || 0,
          az: jsonData.az || 0,
          gx: jsonData.gx || 0,
          gy: jsonData.gy || 0,
          gz: jsonData.gz || 0,
          time: Date.now()
        };
        
        // Full sensor data from WiFi
        setSensorData(currentReading);
        
        // Calculate magnitude for display
        const accelMag = Math.sqrt(currentReading.ax ** 2 + currentReading.ay ** 2 + currentReading.az ** 2);
        const gyroMag = Math.sqrt(currentReading.gx ** 2 + currentReading.gy ** 2 + currentReading.gz ** 2);
        setAccelValue(accelMag);
        setGyroValue(gyroMag);
        
        // Calibrate baseline during first 3 seconds (device should be at rest)
        if (isCalibratingRef.current) {
          const calibrationTime = Date.now() - calibrationStartTimeRef.current;
          if (calibrationTime < 3000) {
            baselineSamplesRef.current.push(currentReading);
            // Calculate running average for baseline
            const samples = baselineSamplesRef.current;
            baselineRef.current = {
              ax: samples.reduce((sum, s) => sum + s.ax, 0) / samples.length,
              ay: samples.reduce((sum, s) => sum + s.ay, 0) / samples.length,
              az: samples.reduce((sum, s) => sum + s.az, 0) / samples.length,
              gx: samples.reduce((sum, s) => sum + s.gx, 0) / samples.length,
              gy: samples.reduce((sum, s) => sum + s.gy, 0) / samples.length,
              gz: samples.reduce((sum, s) => sum + s.gz, 0) / samples.length,
            };
            return; // Don't detect movements during calibration
          } else {
            isCalibratingRef.current = false;
            console.log('✅ Baseline calibrated:', baselineRef.current);
          }
        }
        
        // Calculate change from baseline (delta)
        const deltaAccel = {
          x: currentReading.ax - baselineRef.current.ax,
          y: currentReading.ay - baselineRef.current.ay,
          z: currentReading.az - baselineRef.current.az,
        };
        const deltaGyro = {
          x: currentReading.gx - baselineRef.current.gx,
          y: currentReading.gy - baselineRef.current.gy,
          z: currentReading.gz - baselineRef.current.gz,
        };
        
        const deltaAccelMag = Math.sqrt(deltaAccel.x ** 2 + deltaAccel.y ** 2 + deltaAccel.z ** 2);
        const deltaGyroMag = Math.sqrt(deltaGyro.x ** 2 + deltaGyro.y ** 2 + deltaGyro.z ** 2);
        
        // Calculate rate of change (how fast the change happened)
        const timeDelta = (currentReading.time - lastReadingRef.current.time) / 1000; // seconds
        const accelRateOfChange = timeDelta > 0 ? deltaAccelMag / timeDelta : 0;
        const gyroRateOfChange = timeDelta > 0 ? deltaGyroMag / timeDelta : 0;
        
        // Update last reading
        lastReadingRef.current = currentReading;

        // Throttle processing to once per second to avoid double-counting when polling quickly
        if (currentReading.time - lastProcessingRef.current < 1000) {
          return;
        }
        lastProcessingRef.current = currentReading.time;
        
        const SUDDEN_WAKE_ACCEL_DELTA = 10.0;  // m/s² change from baseline
        const SUDDEN_WAKE_GYRO_DELTA = 1.2;    // rad/s change
        const SUDDEN_WAKE_ACCEL_ABS = 15.5;    // absolute magnitude (≈1.6g)
        const SUDDEN_WAKE_GYRO_ABS = 2.6;      // rad/s absolute (≈150°/s)
        const SUDDEN_WAKE_ACCEL_RATE = 22.0;   // m/s² per second
        const SUDDEN_WAKE_GYRO_RATE = 3.5;     // rad/s per second
        
        const MOVEMENT_ACCEL_DELTA = 2.2;
        const MOVEMENT_GYRO_DELTA = 0.35;
        const MOVEMENT_ACCEL_RATE = 5.0;
        const MOVEMENT_GYRO_RATE = 0.7;
        
        const meetsSuddenDelta = deltaAccelMag >= SUDDEN_WAKE_ACCEL_DELTA && deltaGyroMag >= SUDDEN_WAKE_GYRO_DELTA;
        const meetsSuddenAbsolute = accelMag >= SUDDEN_WAKE_ACCEL_ABS || gyroMag >= SUDDEN_WAKE_GYRO_ABS;
        const meetsSuddenRate = accelRateOfChange >= SUDDEN_WAKE_ACCEL_RATE || gyroRateOfChange >= SUDDEN_WAKE_GYRO_RATE;
        const isSuddenWake = meetsSuddenDelta || (meetsSuddenAbsolute && meetsSuddenRate);
        
        const meetsMovementAccel = deltaAccelMag >= MOVEMENT_ACCEL_DELTA || accelRateOfChange >= MOVEMENT_ACCEL_RATE;
        const meetsMovementGyro = deltaGyroMag >= MOVEMENT_GYRO_DELTA || gyroRateOfChange >= MOVEMENT_GYRO_RATE;
        const isNormalMovement = !isSuddenWake && meetsMovementAccel && meetsMovementGyro;
        
        if (isSuddenWake) {
          setCurrentStatus('sudden_wake');
          addEvent('sudden_wake', accelMag, gyroMag);
          
          if (isSleepingRef.current) {
            if (!showGoodSleepPromptRef.current) {
              triggerGoodSleepPrompt();
            } else {
              activateGoodSleepMode(true);
            }
          }
          setTimeout(() => setCurrentStatus('resting'), 2000);
        } else if (isNormalMovement) {
          setCurrentStatus('movement');
          addEvent('movement', accelMag, gyroMag);
          setTimeout(() => setCurrentStatus('resting'), 1500);
        } else {
          // Very small changes - update baseline slightly (adaptive baseline)
          // This helps account for slow position shifts
          const alpha = 0.05; // Smoothing factor
          baselineRef.current = {
            ax: baselineRef.current.ax * (1 - alpha) + currentReading.ax * alpha,
            ay: baselineRef.current.ay * (1 - alpha) + currentReading.ay * alpha,
            az: baselineRef.current.az * (1 - alpha) + currentReading.az * alpha,
            gx: baselineRef.current.gx * (1 - alpha) + currentReading.gx * alpha,
            gy: baselineRef.current.gy * (1 - alpha) + currentReading.gy * alpha,
            gz: baselineRef.current.gz * (1 - alpha) + currentReading.gz * alpha,
          };
        }
        
        return;
      }
    } catch (e) {
      // Not JSON, try pipe format (USB serial)
    }
    
    // Handle pipe-separated format (USB serial)
    const parts = data.split('|');
    if (parts.length === 3) {
      const type = parts[0];
      const accel = parseFloat(parts[1]);
      const gyro = parseFloat(parts[2]);

      if (!isNaN(accel) && !isNaN(gyro)) {
        setAccelValue(accel);
        setGyroValue(gyro);

        if (type === 'SUDDEN_WAKE') {
          setCurrentStatus('sudden_wake');
          addEvent('sudden_wake', accel, gyro);
          
          console.log('Sudden wake detected! isSleeping:', isSleepingRef.current, 'promptShowing:', showGoodSleepPromptRef.current);
          if (isSleepingRef.current) {
            if (!showGoodSleepPromptRef.current) {
              triggerGoodSleepPrompt();
            } else {
              activateGoodSleepMode(true);
            }
          }
          
          setTimeout(() => setCurrentStatus('resting'), 2000);
        } else if (type === 'MOVEMENT') {
          setCurrentStatus('movement');
          addEvent('movement', accel, gyro);
          setTimeout(() => setCurrentStatus('resting'), 1500);
        }
      }
    }
  };

  // Set up data parsing callback when component mounts
  useEffect(() => {
    // Set the callback to parse Arduino data
    dataCallbackRef.current = (data) => {
      parseArduinoData(data);
    };

    // Cleanup: remove callback on unmount
    return () => {
      dataCallbackRef.current = null;
    };
  }, []);

  // Sensor data is processed in real-time for movement detection
  // Final sleep log data (with movement counts, sudden wakes, etc.) is saved to Firebase
  // when sleep tracking ends - see endSleep() function

  // Send sensor data to webhook when WiFi connected and webhook enabled (optional)
  useEffect(() => {
    if (webhookEnabled && webhookURL && connectionType === 'wifi' && arduinoConnected) {
      webhookIntervalRef.current = setInterval(async () => {
        if (sensorData.ax !== 0 || sensorData.ay !== 0 || sensorData.az !== 0) {
          const formattedData = formatSensorData(
            sensorData.ax,
            sensorData.ay,
            sensorData.az,
            sensorData.gx,
            sensorData.gy,
            sensorData.gz
          );
          
          const result = await sendSensorDataToWebhook(webhookURL, formattedData);
          setWebhookStatus({
            success: result.success,
            message: result.success
              ? `HTTP ${result.status} - ${result.statusText}`
              : `Error: ${result.error}`,
          });
        }
      }, 1000); // Send every second like Arduino code
    } else {
      if (webhookIntervalRef.current) {
        clearInterval(webhookIntervalRef.current);
        webhookIntervalRef.current = null;
      }
    }

    return () => {
      if (webhookIntervalRef.current) {
        clearInterval(webhookIntervalRef.current);
      }
    };
  }, [webhookEnabled, webhookURL, connectionType, arduinoConnected, sensorData]);

  // Persist movement data and events to localStorage - only when sleep tracking is active
  useEffect(() => {
    // Only save events if sleep tracking is active
    if (!isSleeping || !sleepStartTime) {
      // Clear events and movements from localStorage when sleep tracking stops
      const savedState = localStorage.getItem('bandDemoState');
      let existingState = {};
      try {
        if (savedState) {
          existingState = JSON.parse(savedState);
        }
      } catch (e) {
        console.error('Error parsing saved state:', e);
      }
      
      const stateToSave = {
        ...existingState,
        sleepMovements: [],
        disturbedPeriods: [],
        movementWindow: [],
        events: [], // Clear events when not tracking
        sleepStartTime: null // Clear sleep start time
      };
      localStorage.setItem('bandDemoState', JSON.stringify(stateToSave));
      return;
    }
    
    // Save events only when sleep tracking is active
    const savedState = localStorage.getItem('bandDemoState');
    let existingState = {};
    try {
      if (savedState) {
        existingState = JSON.parse(savedState);
      }
    } catch (e) {
      console.error('Error parsing saved state:', e);
    }
    
    const stateToSave = {
      ...existingState,
      sleepMovements: sleepMovements,
      disturbedPeriods: disturbedPeriods,
      movementWindow: movementWindowRef.current,
      events: events, // Only save events when tracking
      sleepStartTime: sleepStartTime // Save current session start time
    };
    localStorage.setItem('bandDemoState', JSON.stringify(stateToSave));
  }, [isSleeping, sleepStartTime, sleepMovements, disturbedPeriods, events]);


  // Cleanup on unmount - only save if sleep tracking is active
  useEffect(() => {
    return () => {
      // Only save events if sleep tracking is active
      if (!isSleeping) {
        return;
      }
      
      // Save events and movement data before unmounting (only if tracking)
      const savedState = localStorage.getItem('bandDemoState');
      let existingState = {};
      try {
        if (savedState) {
          existingState = JSON.parse(savedState);
        }
      } catch (e) {
        console.error('Error parsing saved state on unmount:', e);
      }
      
      const stateToSave = {
        ...existingState,
        sleepMovements: sleepMovements,
        disturbedPeriods: disturbedPeriods,
        movementWindow: movementWindowRef.current,
        events: events // Only save events when tracking
      };
      localStorage.setItem('bandDemoState', JSON.stringify(stateToSave));
      // Don't disconnect Arduino on unmount - let it persist across pages
      // Only disconnect if explicitly stopping sleep tracking
    };
  }, [isSleeping, sleepStartTime, sleepMovements, disturbedPeriods, events]);

  useEffect(() => {
    return () => {
      if (promptTimeoutRef.current) {
        clearTimeout(promptTimeoutRef.current);
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  // Connection is now managed in the Sidebar via global context
  // No local connect/disconnect functions needed

  const triggerGoodSleepPrompt = () => {
    console.log('Triggering Good Sleep Prompt');
    setShowGoodSleepPrompt(true);
    showGoodSleepPromptRef.current = true;
    setPromptCountdown(10);
    
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    if (promptTimeoutRef.current) {
      clearTimeout(promptTimeoutRef.current);
    }
    
    countdownIntervalRef.current = setInterval(() => {
      setPromptCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current);
          setShowGoodSleepPrompt(false);
          showGoodSleepPromptRef.current = false;
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    
    promptTimeoutRef.current = setTimeout(() => {
      setShowGoodSleepPrompt(false);
      showGoodSleepPromptRef.current = false;
      clearInterval(countdownIntervalRef.current);
    }, 10000);
  };
  
  const activateGoodSleepMode = async (autoActivated = false) => {
    console.log('Activating Good Sleep Mode, auto:', autoActivated);
    if (promptTimeoutRef.current) {
      clearTimeout(promptTimeoutRef.current);
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    setShowGoodSleepPrompt(false);
    showGoodSleepPromptRef.current = false;
    
    try {
      const logsRef = collection(db, 'users', currentUser.uid, 'sleepLogs');
      await addDoc(logsRef, {
        date: new Date().toISOString().split('T')[0],
        timestamp: new Date().toISOString(),
        type: 'good_sleep_mode_activated',
        autoActivated,
        reason: autoActivated ? 'Second sudden movement detected' : 'User accepted prompt',
        createdAt: new Date().toISOString(),
        source: 'band'
      });
      console.log('✅ Good Sleep Mode activation logged to Firebase');
    } catch (error) {
      console.error('❌ Error logging Good Sleep Mode activation:', error);
    }
    
    openGoodSleepMode(true); // true = auto-play music
  };
  
  const dismissGoodSleepPrompt = () => {
    console.log('Dismissing Good Sleep Prompt - continuing tracking');
    if (promptTimeoutRef.current) {
      clearTimeout(promptTimeoutRef.current);
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    setShowGoodSleepPrompt(false);
    showGoodSleepPromptRef.current = false;
    setPromptCountdown(10);
    
    // Ensure Arduino connection remains active and serial reading continues
    if (arduinoConnected && portRef.current) {
      console.log('✅ Band connection maintained after dismissing prompt');
      // Check if reader is still active, restart if needed
      if (!readerRef.current && portRef.current.readable) {
        console.log('🔄 Restarting serial data reading after prompt dismissal');
        readSerialData();
      } else {
        console.log('✅ Serial reader is still active');
      }
    }
  };

  // Serial data reading is now handled in global context
  // Data parsing callback is set up in useEffect above

  const addEvent = (type, accel, gyro) => {
    const timestamp = new Date().toLocaleTimeString();
    const newEvent = {
      id: Date.now(),
      type,
      timestamp,
      accel: accel.toFixed(2),
      gyro: gyro.toFixed(1),
    };
    
    setEvents(prev => {
      const updated = [newEvent, ...prev].slice(0, 50); // Keep last 50 events
      // Save events immediately - only if sleep tracking is active
      if (isSleepingRef.current) {
        setTimeout(() => {
          const savedState = localStorage.getItem('bandDemoState');
          let stateToSave = {};
          try {
            if (savedState) {
              stateToSave = JSON.parse(savedState);
            }
          } catch (e) {
            console.error('Error parsing saved state:', e);
          }
          localStorage.setItem('bandDemoState', JSON.stringify({
            ...stateToSave,
            events: updated
          }));
        }, 0);
      }
      return updated;
    });
    
    console.log('addEvent called, type:', type, 'isSleeping:', isSleepingRef.current);
    if (isSleepingRef.current) {
      const movement = {
        time: Date.now(),
        type,
        accel,
        gyro,
      };
      
      setSleepMovements(prev => {
        const updated = [...prev, movement];
        console.log(`✅ Movement tracked! Total: ${updated.length}`);
        
        setTimeout(() => {
          const savedState = localStorage.getItem('bandDemoState');
          let stateToSave = {};
          try {
            if (savedState) {
              stateToSave = JSON.parse(savedState);
            }
          } catch (e) {
            console.error('Error parsing saved state:', e);
          }
          localStorage.setItem('bandDemoState', JSON.stringify({
            ...stateToSave,
            isSleeping: true,
            sleepStartTime,
            sleepMovements: updated,
            disturbedPeriods,
            movementWindow: movementWindowRef.current,
            wasArduinoConnected: arduinoConnected
          }));
        }, 0);
        
        return updated;
      });
      
      movementWindowRef.current.push(movement);
      const thirtySecondsAgo = Date.now() - 30000;
      movementWindowRef.current = movementWindowRef.current.filter(m => m.time > thirtySecondsAgo);
      
      if (movementWindowRef.current.length >= 5) {
        const disturbedStart = movementWindowRef.current[0].time;
        setDisturbedPeriods(prev => {
          const lastPeriod = prev[prev.length - 1];
          const updated = lastPeriod && (disturbedStart - lastPeriod.end) < 60000
            ? [...prev.slice(0, -1), { ...lastPeriod, end: Date.now() }]
            : [...prev, { start: disturbedStart, end: Date.now() }];
          
          console.log(`🔴 Disturbed period detected! Total: ${updated.length}`);
          return updated;
        });
      }
    }
  };

  const simulateMovement = () => {
    const accel = 2.5 + Math.random() * 1.0;
    const gyro = 50 + Math.random() * 50;
    setAccelValue(accel);
    setGyroValue(gyro);
    setCurrentStatus('movement');
    addEvent('movement', accel, gyro);
    
    setTimeout(() => {
      setCurrentStatus('resting');
      setAccelValue(1.0);
      setGyroValue(5);
    }, 2000);
  };


  const getStatusColor = () => {
    switch (currentStatus) {
      case 'sudden_wake': return 'from-red-500 to-orange-500';
      case 'movement': return 'from-yellow-500 to-amber-500';
      default: return 'from-blue-500 to-purple-500';
    }
  };

  const getStatusIcon = () => {
    switch (currentStatus) {
      case 'sudden_wake': return <Zap className="w-8 h-8" />;
      case 'movement': return <Activity className="w-8 h-8" />;
      default: return <Moon className="w-8 h-8" />;
    }
  };

  const getStatusText = () => {
    switch (currentStatus) {
      case 'sudden_wake': return 'Sudden Wake Detected!';
      case 'movement': return 'Movement Detected';
      default: return 'Resting / Sleep Mode';
    }
  };

  const startSleep = async () => {
    // Check if already tracking
    if (isSleeping) {
      console.log('Sleep tracking already active');
      return;
    }
    
    // Check if Arduino is connected (connection is managed in Sidebar)
    if (!arduinoConnected) {
      setConnectionError('⚠️ Please connect the band first using the sidebar button.');
      return;
    }
    
    // Start tracking immediately if connected
    const startTime = Date.now();
    // Clear all previous data to start fresh
    setSleepMovements([]);
    setDisturbedPeriods([]);
    setSleepSummary(null);
    setEvents([]);
    movementWindowRef.current = [];
    setConnectionError('');
    
    // Reset baseline calibration for new sleep session
    isCalibratingRef.current = true;
    calibrationStartTimeRef.current = Date.now();
    baselineSamplesRef.current = [];
    baselineRef.current = { ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0 };
    lastReadingRef.current = { ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0, time: Date.now() };
    console.log('🔄 Resetting baseline calibration for new sleep session...');
    
    // Clear old data from localStorage before starting new session
    const savedState = localStorage.getItem('bandDemoState');
    let stateToSave = {};
    try {
      if (savedState) {
        stateToSave = JSON.parse(savedState);
      }
    } catch (e) {
      console.error('Error parsing saved state:', e);
    }
    localStorage.setItem('bandDemoState', JSON.stringify({
      ...stateToSave,
      events: [],
      sleepMovements: [],
      disturbedPeriods: [],
      movementWindow: [],
      sleepStartTime: startTime // Set new session start time
    }));
    
    startSleepTracking(startTime);
    console.log('Sleep tracking started! isSleepingRef:', globalIsSleepingRef.current);
  };

  const endSleep = async () => {
    if (!sleepStartTime) return;
    
    console.log('🛑 Ending sleep tracking...');
    console.log('📊 Sleep movements:', sleepMovements);
    console.log('📊 Movement count:', sleepMovements.length);
    console.log('📊 Events count:', events.length);
    
    const sleepEndTime = Date.now();
    const totalSleepMs = sleepEndTime - sleepStartTime;
    const totalSleepHours = totalSleepMs / (1000 * 60 * 60);
    const totalSleepMinutes = Math.floor((totalSleepMs / (1000 * 60)) % 60);
    const sleepHoursDisplay = Math.floor(totalSleepHours);
    
    const totalMovements = sleepMovements.length;
    const suddenWakes = sleepMovements.filter(m => m.type === 'sudden_wake').length;
    const normalMovements = sleepMovements.filter(m => m.type === 'movement').length;
    
    console.log(`📈 Total: ${totalMovements}, Normal: ${normalMovements}, Sudden: ${suddenWakes}`);
    
    const totalDisturbedTimeMs = disturbedPeriods.reduce((sum, period) => {
      return sum + (period.end - period.start);
    }, 0);
    const disturbedMinutes = Math.floor(totalDisturbedTimeMs / (1000 * 60));
    
    const sleepQuality = totalMovements < 5 ? 'Excellent' : 
                        totalMovements < 15 ? 'Good' : 
                        totalMovements < 30 ? 'Fair' : 'Poor';
    
    const summary = {
      duration: `${sleepHoursDisplay}h ${totalSleepMinutes}m`,
      totalMovements,
      suddenWakes,
      normalMovements,
      disturbedPeriods: disturbedPeriods.length,
      disturbedMinutes,
      quality: sleepQuality,
      startTime: new Date(sleepStartTime).toLocaleString(),
      endTime: new Date(sleepEndTime).toLocaleString(),
    };
    
    setSleepSummary(summary);
    setIsTracking(false);
    stopSleepTracking();
    
    // Save events to Firebase before clearing
    const eventsToSave = [...events];
    
    try {
      const logsRef = collection(db, 'users', currentUser.uid, 'sleepLogs');
      const logData = {
        date: new Date(sleepStartTime).toISOString().split('T')[0],
        hours: totalSleepHours,
        startTime: new Date(sleepStartTime).toISOString(),
        endTime: new Date(sleepEndTime).toISOString(),
        totalMovements,
        suddenWakes,
        normalMovements,
        disturbedPeriods: disturbedPeriods.length,
        disturbedMinutes,
        quality: sleepQuality.toLowerCase(),
        notes: `Band tracked: ${totalMovements} movements (${normalMovements} normal, ${suddenWakes} sudden wakes). ${disturbedPeriods.length} disturbed periods totaling ${disturbedMinutes} minutes.`,
        movements: sleepMovements.map(m => ({
          time: new Date(m.time).toISOString(),
          type: m.type,
          accel: m.accel,
          gyro: m.gyro,
        })),
        events: eventsToSave.map(e => ({
          id: e.id,
          type: e.type,
          timestamp: e.timestamp,
          accel: e.accel,
          gyro: e.gyro,
        })),
        createdAt: new Date().toISOString(),
        source: 'band',
      };
      
      console.log('💾 Saving to Firebase:', logData);
      await addDoc(logsRef, logData);
      console.log('✅ Sleep log saved successfully to Firebase!');
    } catch (error) {
      console.error('❌ Error saving sleep log:', error);
      console.error('Error details:', error.message);
    }
    
    // Clear events and movements after saving
    setEvents([]);
    setSleepMovements([]);
    setDisturbedPeriods([]);
    movementWindowRef.current = [];
    
    // Clear events and movements from localStorage
    const savedState = localStorage.getItem('bandDemoState');
    let stateToSave = {};
    try {
      if (savedState) {
        stateToSave = JSON.parse(savedState);
      }
    } catch (e) {
      console.error('Error parsing saved state:', e);
    }
    localStorage.setItem('bandDemoState', JSON.stringify({
      ...stateToSave,
      events: [],
      sleepMovements: [],
      disturbedPeriods: [],
      movementWindow: [],
      sleepStartTime: null
    }));
    console.log('✅ Events and movements cleared after saving');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8 ml-72">
      {/* Page Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-2">Sleep Band Demo</h1>
        <p className="text-zinc-400">Arduino Nano + MPU6050 + BMP280 Datastream</p>
      </motion.div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card - Current Status */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-semibold text-zinc-100">Current Status</h2>
          </div>

          {/* Card Content */}
          <div className="space-y-3">
            {/* A. Resting/Sleep Mode Status Banner */}
            <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-purple-500/30 rounded-lg p-4 flex items-center gap-3">
              <Moon className="w-6 h-6 text-purple-300" />
              <span className="text-purple-100">Resting / Sleep Mode</span>
            </div>

            {/* B. Sensor Readings Section */}
            <div className="space-y-3">
              {/* Accelerometer Reading */}
              <div className="bg-zinc-800/50 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-[18px] h-[18px] text-blue-400" />
                  <span className="text-zinc-300 text-sm">Accelerometer</span>
                </div>
                <span className="text-blue-300 font-semibold">{accelValue.toFixed(2)}g</span>
              </div>

              {/* Gyroscope Reading */}
              <div className="bg-zinc-800/50 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gauge className="w-[18px] h-[18px] text-cyan-400" />
                  <span className="text-zinc-300 text-sm">Gyroscope</span>
                </div>
                <span className="text-cyan-300 font-semibold">{gyroValue.toFixed(2)}°/s</span>
              </div>
              
              {/* Full Sensor Data (WiFi/Webhook) */}
              {(connectionType === 'wifi' || connectionType === 'webhook') && (
                <div className="bg-zinc-800/30 rounded-lg p-3 space-y-2">
                  <div className="text-xs text-zinc-400 mb-2">Full Sensor Data ({connectionType === 'webhook' ? 'Webhook' : 'WiFi'})</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>AX: <span className="text-blue-300">{sensorData.ax.toFixed(2)}</span></div>
                    <div>AY: <span className="text-blue-300">{sensorData.ay.toFixed(2)}</span></div>
                    <div>AZ: <span className="text-blue-300">{sensorData.az.toFixed(2)}</span></div>
                    <div>GX: <span className="text-cyan-300">{sensorData.gx.toFixed(2)}</span></div>
                    <div>GY: <span className="text-cyan-300">{sensorData.gy.toFixed(2)}</span></div>
                    <div>GZ: <span className="text-cyan-300">{sensorData.gz.toFixed(2)}</span></div>
                  </div>
                </div>
              )}
            </div>

            {/* C. Error Alert */}
            {connectionError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start gap-3"
              >
                <AlertTriangle className="w-[18px] h-[18px] text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-300">{connectionError}</p>
              </motion.div>
            )}

            {/* D. Data Processing Info (WiFi/Webhook) */}
            {(connectionType === 'wifi' || connectionType === 'webhook') && arduinoConnected && (
              <div className="pt-4 border-t border-zinc-700">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-[18px] h-[18px] text-zinc-300" />
                  <h3 className="text-lg font-semibold text-zinc-300">Data Processing</h3>
                </div>
                <div className="space-y-3">
                  <div className="bg-zinc-800/30 rounded-lg p-3">
                    <p className="text-sm text-zinc-300 mb-2">
                      <span className="text-green-400">✓</span> Sensor data processed in real-time
                    </p>
                    <p className="text-xs text-zinc-500">
                      MPU6050 data is used to detect movements and sudden wakes. Final sleep log (with movement counts, quality, etc.) is automatically saved to Firebase when sleep tracking ends.
                    </p>
                  </div>

                  {/* Optional Webhook */}
                  <div className="bg-zinc-800/30 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-zinc-300 flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={webhookEnabled}
                          onChange={(e) => setWebhookEnabled(e.target.checked)}
                          className="rounded"
                        />
                        Optional Webhook (for testing)
                      </label>
                    </div>
                    {webhookEnabled && (
                      <>
                        <input
                          type="text"
                          value={webhookURL}
                          onChange={(e) => setWebhookURL(e.target.value)}
                          placeholder="https://webhook.site/your-id"
                          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm mt-2"
                        />
                        {webhookStatus.message && (
                          <p className={`text-xs mt-1 ${webhookStatus.success ? 'text-green-400' : 'text-red-400'}`}>
                            {webhookStatus.success ? '✓' : '✗'} {webhookStatus.message}
                          </p>
                        )}
                      </>
                    )}
                    <p className="text-xs text-zinc-500 mt-1">
                      Optional: Send raw sensor data to external webhook for testing
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* E. Sleep Tracking Controls Section */}
            <div className="pt-4">
              <div className="flex items-center gap-2 mb-4">
                <Moon className="w-[18px] h-[18px] text-zinc-300" />
                <h3 className="text-lg font-semibold text-zinc-300">Sleep Tracking Controls</h3>
              </div>

              <div className="space-y-3">
                {/* Button 1 - Start/Stop Sleep Tracking */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (!isTracking) {
                      setIsTracking(true);
                      startSleep();
                    } else {
                      setIsTracking(false);
                      endSleep();
                    }
                  }}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all"
                >
                  {isTracking ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  {isTracking ? 'Stop Sleep Tracking' : 'Start Sleep Tracking'}
                </motion.button>

                {/* Button 2 - Connection Status Info */}
                <div className="w-full bg-zinc-800/50 rounded-xl p-4 flex items-center justify-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${arduinoConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                  <span className="text-sm text-zinc-300">
                    {arduinoConnected ? 'Band Connected' : 'Band Disconnected'}
                  </span>
                  <p className="text-xs text-zinc-500 mt-1">
                    {arduinoConnected 
                      ? `Connected via ${connectionType === 'wifi' ? 'WiFi' : connectionType === 'webhook' ? 'Webhook' : 'USB'}` 
                      : 'Use sidebar to connect'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Card - Event Log */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-6"
        >
          {/* Card Header */}
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-green-400" />
            <h2 className="text-xl font-semibold text-zinc-100">Event Log</h2>
          </div>

          {/* Card Content - Show events regardless of sleep tracking status */}
          <div className="min-h-[400px] flex items-center justify-center">
            {events.length === 0 ? (
              <div className="text-center">
                <Activity className="w-12 h-12 text-zinc-500 opacity-50 mx-auto mb-3" />
                <p className="text-zinc-500">
                  {isTracking 
                    ? 'No events detected yet. Movement will appear here.' 
                    : 'No events yet. Start sleep tracking to begin recording movement events.'}
                </p>
              </div>
            ) : (
              <div className="w-full h-[400px] overflow-y-auto pr-2 event-log-scrollbar">
                <div className="space-y-3 pb-2">
                  <AnimatePresence>
                    {events.map((event) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className={`p-4 rounded-lg border-l-4 bg-zinc-800/50 ${
                          event.type === 'sudden_wake'
                            ? 'border-red-500'
                            : 'border-yellow-500'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              {event.type === 'sudden_wake' ? (
                                <Zap className="w-4 h-4 text-red-400" />
                              ) : (
                                <Activity className="w-4 h-4 text-yellow-400" />
                              )}
                              <span className="text-white font-semibold">
                                {event.type === 'sudden_wake' ? 'Sudden Wake' : 'Movement'}
                              </span>
                            </div>
                            <div className="text-sm text-zinc-400">
                              Accel: {event.accel}g | Gyro: {event.gyro}°/s
                            </div>
                          </div>
                          <span className="text-xs text-zinc-500">{event.timestamp}</span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Device Info Card - Bottom, Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 bg-gradient-to-br from-zinc-900 to-zinc-800 border border-zinc-700 rounded-xl hover:border-zinc-600 transition-colors"
      >
        <div className="pt-6 pb-6 px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {/* Info Block 1 - Device Status */}
            <div>
              <p className="text-zinc-500 text-sm mb-2">Device Status</p>
              <div className="flex items-center justify-center gap-2">
                <div className={`w-2 h-2 rounded-full ${arduinoConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                <span className={`font-semibold ${arduinoConnected ? 'text-green-400' : 'text-red-400'}`}>
                  {arduinoConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>

            {/* Info Block 2 - Battery Level */}
            <div>
              <p className="text-zinc-500 text-sm mb-2">Battery Level</p>
              <p className="text-blue-300 font-semibold text-lg">87%</p>
            </div>

            {/* Info Block 3 - Last Sync */}
            <div>
              <p className="text-zinc-500 text-sm mb-2">Last Sync</p>
              <p className="text-purple-300 font-semibold text-lg">2 min ago</p>
            </div>
          </div>
        </div>
      </motion.div>

        {sleepSummary && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-dark-card rounded-2xl p-6 border border-dark-border"
          >
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Moon className="w-6 h-6 text-blue-400" />
              Sleep Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="text-gray-400 text-sm mb-1">Duration</div>
                <div className="text-3xl font-bold text-white">{sleepSummary.duration}</div>
              </div>
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="text-gray-400 text-sm mb-1">Sleep Quality</div>
                <div className={`text-3xl font-bold ${
                  sleepSummary.quality === 'Excellent' ? 'text-green-400' :
                  sleepSummary.quality === 'Good' ? 'text-blue-400' :
                  sleepSummary.quality === 'Fair' ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {sleepSummary.quality}
                </div>
              </div>
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="text-gray-400 text-sm mb-1">Total Movements</div>
                <div className="text-3xl font-bold text-white">{sleepSummary.totalMovements}</div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-5 h-5 text-yellow-400" />
                  <span className="font-semibold text-white">Movement Details</span>
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  <div className="flex justify-between">
                    <span>Normal Movements:</span>
                    <span className="text-white font-semibold">{sleepSummary.normalMovements}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sudden Wakes:</span>
                    <span className="text-white font-semibold">{sleepSummary.suddenWakes}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Disturbed Periods:</span>
                    <span className="text-white font-semibold">{sleepSummary.disturbedPeriods}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Disturbed Time:</span>
                    <span className="text-white font-semibold">{sleepSummary.disturbedMinutes}m</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <span className="font-semibold text-white">Time Details</span>
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  <div>
                    <span className="block mb-1">Sleep Start:</span>
                    <span className="text-white font-semibold">{sleepSummary.startTime}</span>
                  </div>
                  <div>
                    <span className="block mb-1">Wake Up:</span>
                    <span className="text-white font-semibold">{sleepSummary.endTime}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-blue-300 text-sm">
                ✅ Sleep log saved to Firebase and will appear in your Logs page!
              </p>
            </div>
          </motion.div>
        )}

      {/* Good Sleep Mode Prompt Popup */}
      <AnimatePresence>
        {showGoodSleepPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-dark-card rounded-2xl p-8 max-w-md w-full border border-dark-border relative"
            >
              <button
                onClick={dismissGoodSleepPrompt}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center mb-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-20 h-20 mx-auto mb-4 text-6xl"
                >
                  🌙
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-2">Sudden Movement Detected</h2>
                <p className="text-gray-300">Would you like to activate Good Sleep Mode?</p>
              </div>

              <div className="flex flex-col items-center mb-6">
                <div className="relative w-32 h-32 mb-4">
                  {/* Background circle */}
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="rgba(139, 92, 246, 0.2)"
                      strokeWidth="8"
                      fill="none"
                    />
                    {/* Animated countdown circle */}
                    <motion.circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="url(#gradient)"
                      strokeWidth="8"
                      fill="none"
                      strokeLinecap="round"
                      initial={{ strokeDasharray: "352 352", strokeDashoffset: 0 }}
                      animate={{ strokeDashoffset: (promptCountdown / 10) * 352 }}
                      transition={{ duration: 0.5, ease: "linear" }}
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                  </svg>
                  {/* Countdown number */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.span
                      key={promptCountdown}
                      initial={{ scale: 1.2, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-5xl font-bold text-white"
                    >
                      {promptCountdown}
                    </motion.span>
                  </div>
                </div>
                <p className="text-sm text-gray-400">Auto-dismisses in {promptCountdown} seconds</p>
              </div>

              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => activateGoodSleepMode(false)}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg"
                >
                  Yes, Activate Good Sleep Mode
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={dismissGoodSleepPrompt}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 px-6 rounded-xl transition-all"
                >
                  No, Continue Tracking
                </motion.button>
              </div>

              <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="text-yellow-300 text-xs text-center">
                  ⚡ Another sudden movement will auto-activate Good Sleep Mode
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
