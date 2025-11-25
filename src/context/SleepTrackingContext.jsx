import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';

const SleepTrackingContext = createContext();

export const useSleepTracking = () => {
  const context = useContext(SleepTrackingContext);
  if (!context) {
    throw new Error('useSleepTracking must be used within SleepTrackingProvider');
  }
  return context;
};

export const SleepTrackingProvider = ({ children }) => {
  const [isSleeping, setIsSleeping] = useState(false);
  const [sleepStartTime, setSleepStartTime] = useState(null);
  const [showGoodSleepMode, setShowGoodSleepMode] = useState(false);
  const [autoPlayMusic, setAutoPlayMusic] = useState(false);
  const isSleepingRef = useRef(false);
  
  // Global Arduino port references
  const portRef = useRef(null);
  const readerRef = useRef(null);
  const hasConnectedRef = useRef(false);
  const dataCallbackRef = useRef(null); // Callback for parsed data
  const [arduinoConnected, setArduinoConnected] = useState(false);
  
  // WiFi connection state
  const [connectionType, setConnectionType] = useState('usb'); // 'usb', 'wifi', or 'webhook'
  const [esp32IP, setEsp32IP] = useState('');
  const wifiPollIntervalRef = useRef(null);
  const wifiErrorCountRef = useRef(0);
  const wifiMaxErrorsRef = useRef(10); // Increased tolerance - Max consecutive errors before disconnecting
  const wifiAbortControllerRef = useRef(null);
  const wifiPollIntervalMsRef = useRef(1000); // Dynamic polling interval (starts at 1 second)
  const arduinoConnectedRef = useRef(false);
  const connectionTypeRef = useRef('usb');
  
  // Webhook/Backend connection state
  // Default to AWS API Gateway base URL (without /sensor-data)
  const [backendURL, setBackendURL] = useState(
    import.meta.env.VITE_BACKEND_URL || 'https://rm9blh8b1e.execute-api.ap-south-1.amazonaws.com/prod'
  );
  const webhookPollIntervalRef = useRef(null);
  const webhookErrorCountRef = useRef(0);
  const webhookMaxErrorsRef = useRef(10);
  
  // Sync refs with state
  useEffect(() => {
    arduinoConnectedRef.current = arduinoConnected;
  }, [arduinoConnected]);
  
  useEffect(() => {
    connectionTypeRef.current = connectionType;
  }, [connectionType]);

  // Load persisted state on mount
  useEffect(() => {
    const savedState = localStorage.getItem('sleepTrackingState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        if (parsed.isSleeping && parsed.sleepStartTime) {
          setIsSleeping(true);
          isSleepingRef.current = true;
          setSleepStartTime(parsed.sleepStartTime);
          console.log('Restored sleep tracking state from localStorage');
        }
        if (parsed.arduinoConnected) {
          setArduinoConnected(true);
          hasConnectedRef.current = true;
          console.log('Restored Arduino connection state from localStorage');
        }
      } catch (error) {
        console.error('Error loading saved state:', error);
      }
    }
  }, []);

  // Persist state to localStorage
  useEffect(() => {
    if (isSleeping || arduinoConnected) {
      localStorage.setItem('sleepTrackingState', JSON.stringify({
        isSleeping,
        sleepStartTime,
        arduinoConnected
      }));
    } else {
      localStorage.removeItem('sleepTrackingState');
    }
  }, [isSleeping, sleepStartTime, arduinoConnected]);

  const startSleepTracking = (startTime) => {
    setIsSleeping(true);
    isSleepingRef.current = true;
    setSleepStartTime(startTime);
    console.log('Global sleep tracking started');
  };

  const stopSleepTracking = () => {
    setIsSleeping(false);
    isSleepingRef.current = false;
    setSleepStartTime(null);
    setShowGoodSleepMode(false);
    setAutoPlayMusic(false);
    console.log('Global sleep tracking stopped');
  };

  const openGoodSleepMode = (shouldAutoPlay = false) => {
    setShowGoodSleepMode(true);
    setAutoPlayMusic(shouldAutoPlay);
    console.log('Opening Good Sleep Mode, autoPlay:', shouldAutoPlay);
  };

  const closeGoodSleepMode = () => {
    setShowGoodSleepMode(false);
    setAutoPlayMusic(false);
  };

  // Arduino connection management functions
  const connectArduino = async (type = 'usb', ip = '', backendUrl = '') => {
    try {
      if (type === 'webhook') {
        const url = backendUrl || backendURL;
        if (!url || url.trim() === '') {
          throw new Error('Backend URL is required for webhook connection');
        }
        
        // Test backend connection for AWS API Gateway
        // AWS API Gateway endpoints don't have /health endpoint by default
        try {
          // Try to fetch from the sensor-data endpoint to verify it's working
          const testEndpoint = url.includes('/sensor-data') ? url : `${url}/sensor-data`;
          const testResponse = await fetch(testEndpoint, {
            method: 'GET',
            signal: AbortSignal.timeout(5000),
          });
          
          // Even if it returns 404 or error, if we get a response, the endpoint exists
          console.log('✅ Backend endpoint is reachable');
        } catch (error) {
          // For AWS API Gateway, we'll still try to connect
          // The actual test will happen during polling
          console.log('⚠️ Backend endpoint test failed, but will attempt connection anyway');
        }
        
        setConnectionType('webhook');
        setBackendURL(url);
        setArduinoConnected(true);
        hasConnectedRef.current = true;
        
        // Update refs immediately
        arduinoConnectedRef.current = true;
        connectionTypeRef.current = 'webhook';
        
        console.log('✅ Webhook connection established:', url);
        
        startWebhookPolling(url);
      } else if (type === 'wifi') {
        let deviceIP = ip;
        
        if (!deviceIP || deviceIP.trim() === '') {
          console.log('🔍 Auto-discovering ESP32 device...');
          deviceIP = await discoverESP32();
          
          if (!deviceIP) {
            console.error('❌ ESP32 device not found on network');
            throw new Error('ZenSleep Band not found. Make sure it\'s connected to the same WiFi network and try again.');
          }
          
          console.log('✅ Found ESP32 at:', deviceIP);
        }
        
        setConnectionType('wifi');
        setEsp32IP(deviceIP);
        setArduinoConnected(true);
        hasConnectedRef.current = true;
        
        // Update refs immediately (before useEffect runs) so polling can start
        arduinoConnectedRef.current = true;
        connectionTypeRef.current = 'wifi';
        
        console.log('✅ ESP32 WiFi connected:', deviceIP);
        
        startWiFiPolling(deviceIP);
      } else {
        if (hasConnectedRef.current && arduinoConnected && portRef.current) {
          console.log('Arduino already connected');
          return;
        }
        
        if (!('serial' in navigator)) {
          console.error('WebSerial API not supported. Use Chrome/Edge browser.');
          return;
        }

        const port = await navigator.serial.requestPort();
        await port.open({ baudRate: 115200 });
        
        portRef.current = port;
        setConnectionType('usb');
        setArduinoConnected(true);
        hasConnectedRef.current = true;
        console.log('✅ Arduino USB connected globally');
        
        readSerialData();
      }
    } catch (error) {
      if (error.name !== 'NotFoundError') {
        console.error('Arduino connection error:', error);
      }
      throw error;
    }
  };
  
  const discoverESP32 = useCallback(async () => {
    // Try Access Point IP first (always 192.168.4.1 for ESP32 AP mode)
    const apIP = '192.168.4.1';
    console.log(`🔍 Checking Access Point IP: ${apIP}...`);
    
    // Retry logic for discovery
    const maxDiscoveryRetries = 2;
    for (let retry = 0; retry <= maxDiscoveryRetries; retry++) {
      try {
        const apResponse = await fetch(`http://${apIP}/discover`, {
          method: 'GET',
          headers: { 
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          mode: 'cors', // Explicitly enable CORS
          signal: AbortSignal.timeout(5000), // Increased timeout to 5 seconds
          cache: 'no-cache',
          credentials: 'omit',
        });
        
        console.log(`Response status: ${apResponse.status}`);
        
        if (apResponse.ok) {
          const apData = await apResponse.json();
          console.log('Received data:', apData);
          if (apData.device === 'ZenSleep Band') {
            console.log('✅ Found via Access Point:', apData.ip);
            return apData.ip;
          }
        } else {
          console.log(`⚠️ Access Point responded with status: ${apResponse.status}`);
        }
      } catch (error) {
        // Check if it's an internet access denied error that we should retry
        const isInternetError = 
          error.message.includes('ERR_INTERNET_DISCONNECTED') ||
          error.message.includes('ERR_NAME_NOT_RESOLVED') ||
          error.message.includes('Failed to fetch') ||
          error.message.includes('NetworkError') ||
          error.name === 'AbortError';
        
        if (isInternetError && retry < maxDiscoveryRetries) {
          // Retry after a short delay
          await new Promise(resolve => setTimeout(resolve, 200 * (retry + 1)));
          continue;
        }
        
        console.log('Access Point check failed:', error.message);
        if (retry === maxDiscoveryRetries) {
          console.log('Make sure you are connected to ZenSleep-Band WiFi network');
        }
      }
    }
    
    // Try mDNS (if available)
    for (let retry = 0; retry <= 1; retry++) {
      try {
        const response = await fetch('http://zensleep-band.local/discover', {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
          signal: AbortSignal.timeout(5000),
          cache: 'no-cache',
          credentials: 'omit',
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.device === 'ZenSleep Band') {
            console.log('✅ Found via mDNS:', data.ip);
            return data.ip;
          }
        }
      } catch (error) {
        if (retry === 0) {
          // Retry once
          await new Promise(resolve => setTimeout(resolve, 200));
          continue;
        }
        console.log('mDNS discovery failed, trying network scan...');
      }
    }
    
    // Get local network IP range from current connection
    const getLocalNetworkRange = () => {
      // Try to get IP from window.location or use common ranges
      const commonRanges = [
        '192.168.1',
        '192.168.0',
        '192.168.2',
        '192.168.4',
        '10.0.0',
        '172.16.0',
      ];
      return commonRanges;
    };
    
    const ranges = getLocalNetworkRange();
    console.log(`🔍 Scanning ${ranges.length} network ranges...`);
    
    // Scan ranges in parallel for faster discovery
    const rangePromises = ranges.map(async (baseIP) => {
      const promises = [];
      
      // Scan IPs 1-100 in batches
      for (let i = 1; i <= 100; i++) {
        const ip = `${baseIP}.${i}`;
        const promise = fetch(`http://${ip}/discover`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
          signal: AbortSignal.timeout(1000), // Increased timeout to 1 second
          cache: 'no-cache',
          credentials: 'omit',
        })
          .then(async (res) => {
            if (res.ok) {
              const data = await res.json();
              if (data.device === 'ZenSleep Band') {
                console.log('✅ Found via network scan:', data.ip);
                return data.ip;
              }
            }
            return null;
          })
          .catch((error) => {
            // Don't log internet access denied errors during network scan
            // as they're expected when scanning many IPs
            return null;
          });
        
        promises.push(promise);
        
        // Process in batches of 20 to avoid overwhelming
        if (i % 20 === 0) {
          const batchResults = await Promise.all(promises);
          const found = batchResults.find(r => r !== null);
          if (found) return found;
        }
      }
      
      // Check remaining promises
      const results = await Promise.all(promises);
      return results.find(r => r !== null);
    });
    
    // Wait for first successful discovery
    const results = await Promise.allSettled(rangePromises);
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        return result.value;
      }
    }
    
    return null;
  }, []);
  
  const startWiFiPolling = useCallback((ip) => {
    if (wifiPollIntervalRef.current) {
      clearTimeout(wifiPollIntervalRef.current);
    }
    
    // Reset error count on new connection
    wifiErrorCountRef.current = 0;
    wifiPollIntervalMsRef.current = 1000; // Reset to 1 second
    
    // Abort any pending requests
    if (wifiAbortControllerRef.current) {
      wifiAbortControllerRef.current.abort();
    }
    
    // Use a recursive setTimeout instead of setInterval for dynamic intervals
    const poll = async () => {
      // Check if we're still connected (use refs to avoid stale closures)
      if (!arduinoConnectedRef.current || connectionTypeRef.current !== 'wifi') {
        console.log('⏸️ Polling stopped: not connected', {
          arduinoConnected: arduinoConnectedRef.current,
          connectionType: connectionTypeRef.current
        });
        return; // Stop polling if disconnected
      }
      
      // Skip if too many errors, but still try to recover
      if (wifiErrorCountRef.current >= wifiMaxErrorsRef.current) {
        // Return early - safePoll will schedule next poll
        return;
      }
      
      // Create new AbortController for this request
      wifiAbortControllerRef.current = new AbortController();
      const timeoutId = setTimeout(() => {
        wifiAbortControllerRef.current.abort();
      }, 5000); // Increased to 5 second timeout for local network
      
      // Retry logic for handling internet access denied errors
      let retryCount = 0;
      const maxRetries = 2;
      let lastError = null;
      
      while (retryCount <= maxRetries) {
        try {
          // Only log every 10th poll to reduce console spam
          if (wifiErrorCountRef.current === 0 && Math.random() < 0.1 && retryCount === 0) {
            console.log(`📡 Polling ${ip}/data...`);
          }
          
          const response = await fetch(`http://${ip}/data`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
            mode: 'cors',
            signal: wifiAbortControllerRef.current.signal,
            cache: 'no-cache',
            credentials: 'omit', // Don't send cookies
            // Add keepalive to help with local network connections
            keepalive: false,
          });
          
          clearTimeout(timeoutId);
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const data = await response.json();
          
          // Reset error count on successful request
          wifiErrorCountRef.current = 0;
          // Reset polling interval to normal on success
          wifiPollIntervalMsRef.current = 1000;
          
          // Handle full sensor data (ax, ay, az, gx, gy, gz)
          if (data.ax !== undefined && data.ay !== undefined && data.az !== undefined) {
            if (dataCallbackRef.current) {
              // Send as JSON string to match expected format
              dataCallbackRef.current(JSON.stringify(data));
            } else {
              console.warn('⚠️ No data callback set - data received but no handler');
            }
          } 
          // Also handle event format for backward compatibility
          else if (data.event) {
            if (dataCallbackRef.current) {
              dataCallbackRef.current(data.event);
            }
          } else {
            console.warn('⚠️ Data received but missing sensor values:', data);
          }
          
          // Success - break out of retry loop
          return;
          
        } catch (error) {
          lastError = error;
          
          // Don't retry on AbortError (timeout) - just return and let next poll handle it
          if (error.name === 'AbortError') {
            clearTimeout(timeoutId);
            // Timeout is expected, don't count as error
            // Next poll will be scheduled by safePoll wrapper
            return;
          }
          
          // Check if this is an internet access denied error
          const isInternetDisconnectedError = 
            error.message.includes('ERR_INTERNET_DISCONNECTED') ||
            error.message.includes('ERR_NAME_NOT_RESOLVED') ||
            error.message.includes('Failed to fetch') ||
            error.message.includes('NetworkError') ||
            error.message.includes('Network request failed') ||
            error.message.includes('Load failed') ||
            (error.name === 'TypeError' && error.message.includes('fetch'));
          
          // For internet disconnected errors on local network, retry immediately
          // This is common when connected to ESP32 AP (no internet but local network works)
          if (isInternetDisconnectedError && retryCount < maxRetries) {
            retryCount++;
            // Small delay before retry (50ms, 100ms)
            await new Promise(resolve => setTimeout(resolve, 50 * retryCount));
            continue; // Retry the request
          }
          
          // If we've exhausted retries or it's a different error, break and handle
          break;
        }
      }
      
      // If we get here, all retries failed
      clearTimeout(timeoutId);
      
      // Determine error type
      const isInternetDisconnectedError = 
        lastError.message.includes('ERR_INTERNET_DISCONNECTED') ||
        lastError.message.includes('ERR_NAME_NOT_RESOLVED') ||
        lastError.message.includes('Failed to fetch') ||
        lastError.message.includes('NetworkError') ||
        lastError.message.includes('Network request failed') ||
        lastError.message.includes('Load failed') ||
        (lastError.name === 'TypeError' && lastError.message.includes('fetch'));
      
      if (isInternetDisconnectedError) {
        // For local ESP32 connections, ERR_INTERNET_DISCONNECTED is often a false positive
        // Only increment error count if we've retried multiple times
        if (retryCount >= maxRetries) {
          wifiErrorCountRef.current++;
          
          // Only log every 5th error to reduce console spam
          if (wifiErrorCountRef.current % 5 === 0) {
            console.warn(`⚠️ Local network issue after retries (${wifiErrorCountRef.current}/${wifiMaxErrorsRef.current}). ESP32 may be unreachable.`);
          }
        }
        // If retries didn't help, it might be a temporary network glitch
        // Don't count as error immediately, let it recover
      } else {
        // Other errors (network errors, etc.) count immediately
        wifiErrorCountRef.current++;
        console.warn(`WiFi polling error (${wifiErrorCountRef.current}/${wifiMaxErrorsRef.current}):`, lastError.message);
      }
      
      // Exponential backoff: increase polling interval on errors
      wifiPollIntervalMsRef.current = Math.min(
          5000, // Max 5 seconds
          wifiPollIntervalMsRef.current * 1.5 // Increase by 50%
        );
      
      // Only disconnect if too many consecutive errors AND not sleeping
      if (wifiErrorCountRef.current >= wifiMaxErrorsRef.current) {
        console.error(`❌ Too many WiFi polling errors. Disconnecting...`);
        
        if (!isSleeping) {
          setArduinoConnected(false);
          hasConnectedRef.current = false;
          if (wifiPollIntervalRef.current) {
            clearTimeout(wifiPollIntervalRef.current);
            wifiPollIntervalRef.current = null;
          }
        } else {
          // During sleep, keep trying but log warning
          console.warn('⚠️ WiFi connection issues during sleep. Will keep retrying...');
          // Reset error count to allow retry after a delay
          setTimeout(() => {
            wifiErrorCountRef.current = Math.max(0, wifiErrorCountRef.current - 3);
            wifiPollIntervalMsRef.current = 2000; // Reset to 2 seconds
          }, 15000); // Reduce error count after 15 seconds
        }
      }
      
      // Next poll will be scheduled by safePoll wrapper
    };
    
    // Wrapper to catch any unexpected errors and keep polling
    const safePoll = async () => {
      try {
        await poll();
      } catch (error) {
        console.error('❌ Unexpected error in poll function:', error);
      } finally {
        // Always schedule next poll if still connected
        if (arduinoConnectedRef.current && connectionTypeRef.current === 'wifi') {
          const nextInterval = wifiErrorCountRef.current >= wifiMaxErrorsRef.current 
            ? wifiPollIntervalMsRef.current * 2  // Slower if too many errors
            : wifiPollIntervalMsRef.current;      // Normal interval
          wifiPollIntervalRef.current = setTimeout(safePoll, nextInterval);
        }
      }
    };
    
    // Start polling immediately
    console.log('🔄 Starting WiFi polling for:', ip, {
      arduinoConnected: arduinoConnectedRef.current,
      connectionType: connectionTypeRef.current
    });
    safePoll();
  }, [isSleeping]);

  const startWebhookPolling = useCallback((url) => {
    if (webhookPollIntervalRef.current) {
      clearTimeout(webhookPollIntervalRef.current);
    }
    
    // Reset error count on new connection
    webhookErrorCountRef.current = 0;
    
    const poll = async () => {
      // Check if we're still connected
      if (!arduinoConnectedRef.current || connectionTypeRef.current !== 'webhook') {
        console.log('⏸️ Webhook polling stopped: not connected');
        return;
      }
      
      // Skip if too many errors
      if (webhookErrorCountRef.current >= webhookMaxErrorsRef.current) {
        return;
      }
      
      try {
        // AWS API Gateway endpoint - GET request to retrieve latest data
        // The endpoint should be the same as POST but with GET method
        // Base URL format: https://xxx.execute-api.region.amazonaws.com/prod
        // Full endpoint: https://xxx.execute-api.region.amazonaws.com/prod/sensor-data
        let endpoint;
        if (url.includes('/sensor-data')) {
          // URL already includes /sensor-data, use as-is
          endpoint = url;
        } else {
          // Base URL provided, append /sensor-data
          endpoint = `${url}/sensor-data`;
        }
        
        const response = await fetch(endpoint, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(5000),
          cache: 'no-cache',
          credentials: 'omit',
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success && result.data) {
          const data = result.data;
          
          // Reset error count on successful request
          webhookErrorCountRef.current = 0;
          
          // Handle sensor data
          if (data.ax !== undefined && data.ay !== undefined && data.az !== undefined) {
            if (dataCallbackRef.current) {
              // Send as JSON string to match expected format
              dataCallbackRef.current(JSON.stringify({
                ax: data.ax,
                ay: data.ay,
                az: data.az,
                gx: data.gx || 0,
                gy: data.gy || 0,
                gz: data.gz || 0
              }));
            } else {
              console.warn('⚠️ No data callback set - data received but no handler');
            }
          }
        } else if (result.success && !result.data) {
          // No data yet, but server is responding - this is OK
          // Don't count as error
        } else {
          throw new Error('Invalid response format');
        }
        
      } catch (error) {
        if (error.name === 'AbortError') {
          // Timeout is expected, don't count as error
          return;
        }
        
        webhookErrorCountRef.current++;
        console.warn(`Webhook polling error (${webhookErrorCountRef.current}/${webhookMaxErrorsRef.current}):`, error.message);
        
        // Only disconnect if too many consecutive errors AND not sleeping
        if (webhookErrorCountRef.current >= webhookMaxErrorsRef.current) {
          console.error(`❌ Too many webhook polling errors. Disconnecting...`);
          
          if (!isSleeping) {
            setArduinoConnected(false);
            hasConnectedRef.current = false;
            if (webhookPollIntervalRef.current) {
              clearTimeout(webhookPollIntervalRef.current);
              webhookPollIntervalRef.current = null;
            }
          } else {
            // During sleep, keep trying but log warning
            console.warn('⚠️ Webhook connection issues during sleep. Will keep retrying...');
            // Reset error count to allow retry after a delay
            setTimeout(() => {
              webhookErrorCountRef.current = Math.max(0, webhookErrorCountRef.current - 3);
            }, 15000);
          }
        }
      }
    };
    
    // Wrapper to catch any unexpected errors and keep polling
    const safePoll = async () => {
      try {
        await poll();
      } catch (error) {
        console.error('❌ Unexpected error in webhook poll function:', error);
      } finally {
        // Always schedule next poll if still connected
        if (arduinoConnectedRef.current && connectionTypeRef.current === 'webhook') {
          const nextInterval = webhookErrorCountRef.current >= webhookMaxErrorsRef.current 
            ? 2000  // Slower if too many errors
            : 1000;  // Normal 1 second interval
          webhookPollIntervalRef.current = setTimeout(safePoll, nextInterval);
        }
      }
    };
    
    // Start polling immediately
    console.log('🔄 Starting webhook polling for:', url, {
      arduinoConnected: arduinoConnectedRef.current,
      connectionType: connectionTypeRef.current
    });
    safePoll();
  }, [isSleeping]);

  const disconnectArduino = async () => {
    try {
      if (isSleeping) {
        console.warn('Cannot disconnect during sleep tracking');
        return;
      }
      
      // Abort any pending WiFi requests
      if (wifiAbortControllerRef.current) {
        wifiAbortControllerRef.current.abort();
        wifiAbortControllerRef.current = null;
      }
      
      // Reset error counts
      wifiErrorCountRef.current = 0;
      webhookErrorCountRef.current = 0;
      
      if (connectionType === 'webhook') {
        if (webhookPollIntervalRef.current) {
          clearTimeout(webhookPollIntervalRef.current);
          webhookPollIntervalRef.current = null;
        }
        setConnectionType('usb');
      } else if (connectionType === 'wifi') {
        if (wifiPollIntervalRef.current) {
          clearTimeout(wifiPollIntervalRef.current);
          wifiPollIntervalRef.current = null;
        }
        setEsp32IP('');
        setConnectionType('usb');
      } else {
        if (readerRef.current) {
          await readerRef.current.cancel();
          readerRef.current = null;
        }
        if (portRef.current) {
          await portRef.current.close();
          portRef.current = null;
        }
      }
      
      setArduinoConnected(false);
      hasConnectedRef.current = false;
      console.log('❌ Arduino disconnected globally');
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  };

  // Serial data reading function
  const readSerialData = useCallback(async () => {
    if (!portRef.current || !portRef.current.readable) {
      console.error('Port not available for reading');
      return;
    }
    
    const textDecoder = new TextDecoderStream();
    const readableStreamClosed = portRef.current.readable.pipeTo(textDecoder.writable);
    const reader = textDecoder.readable.getReader();
    readerRef.current = reader;

    let buffer = '';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed) {
            // Call the data callback if set
            if (dataCallbackRef.current) {
              dataCallbackRef.current(trimmed);
            } else {
              console.log('Arduino data:', trimmed);
            }
          }
        }
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Read error:', error);
        if (!isSleeping) {
          setArduinoConnected(false);
        } else {
          console.log('⚠️ Read error during sleep, maintaining connection...');
        }
      }
    } finally {
      reader.releaseLock();
    }
  }, [isSleeping]);

  // Resume reading if connection exists but reader doesn't
  useEffect(() => {
    if (arduinoConnected && connectionType === 'usb' && portRef.current && !readerRef.current) {
      console.log('Resuming serial data reading...');
      readSerialData();
    }
  }, [arduinoConnected, connectionType, readSerialData]);
  
  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (wifiPollIntervalRef.current) {
        clearTimeout(wifiPollIntervalRef.current);
        wifiPollIntervalRef.current = null;
      }
      if (wifiAbortControllerRef.current) {
        wifiAbortControllerRef.current.abort();
        wifiAbortControllerRef.current = null;
      }
      if (webhookPollIntervalRef.current) {
        clearTimeout(webhookPollIntervalRef.current);
        webhookPollIntervalRef.current = null;
      }
    };
  }, []);
  
  // Reconnection mechanism for WiFi
  useEffect(() => {
    if (connectionType === 'wifi' && esp32IP && !arduinoConnected && wifiErrorCountRef.current >= wifiMaxErrorsRef.current) {
      // Attempt to reconnect after a delay
      const reconnectTimer = setTimeout(async () => {
        console.log('🔄 Attempting to reconnect to ESP32...');
        
        // Retry reconnection with multiple attempts
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const response = await fetch(`http://${esp32IP}/discover`, {
              method: 'GET',
              headers: { 'Accept': 'application/json' },
              signal: AbortSignal.timeout(5000), // Increased timeout
              cache: 'no-cache',
              credentials: 'omit',
            });
            
            if (response.ok) {
              const data = await response.json();
              if (data.device === 'ZenSleep Band') {
                console.log('✅ Reconnected to ESP32');
                wifiErrorCountRef.current = 0;
                setArduinoConnected(true);
                hasConnectedRef.current = true;
                startWiFiPolling(esp32IP);
                return; // Success, exit retry loop
              }
            }
          } catch (error) {
            const isInternetError = 
              error.message.includes('ERR_INTERNET_DISCONNECTED') ||
              error.message.includes('ERR_NAME_NOT_RESOLVED') ||
              error.message.includes('Failed to fetch') ||
              error.message.includes('NetworkError') ||
              error.name === 'AbortError';
            
            if (isInternetError && attempt < 2) {
              // Retry after a short delay for internet errors
              await new Promise(resolve => setTimeout(resolve, 300 * (attempt + 1)));
              continue;
            }
            
            if (attempt === 2) {
              console.log('Reconnection attempt failed after retries, will retry later...');
            }
          }
        }
      }, 5000); // Retry after 5 seconds
      
      return () => clearTimeout(reconnectTimer);
    }
  }, [connectionType, esp32IP, arduinoConnected, startWiFiPolling]);

  const value = {
    isSleeping,
    isSleepingRef,
    sleepStartTime,
    showGoodSleepMode,
    autoPlayMusic,
    portRef,
    readerRef,
    arduinoConnected,
    setArduinoConnected,
    hasConnectedRef,
    connectionType,
    esp32IP,
    setEsp32IP,
    backendURL,
    setBackendURL,
    discoverESP32,
    startSleepTracking,
    stopSleepTracking,
    openGoodSleepMode,
    closeGoodSleepMode,
    connectArduino,
    disconnectArduino,
    readSerialData,
    dataCallbackRef,
  };

  return (
    <SleepTrackingContext.Provider value={value}>
      {children}
    </SleepTrackingContext.Provider>
  );
};
