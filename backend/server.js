const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3001;

// In-memory storage (for demo - use database in production)
let sensorDataStore = [];
const MAX_STORE_SIZE = 1000; // Keep last 1000 readings

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Webhook endpoint to receive sensor data from ESP32
app.post('/api/sensor-data', (req, res) => {
  try {
    const sensorData = {
      ...req.body,
      receivedAt: new Date().toISOString(),
      id: Date.now().toString()
    };
    
    // Store the data
    sensorDataStore.push(sensorData);
    
    // Keep only the most recent data
    if (sensorDataStore.length > MAX_STORE_SIZE) {
      sensorDataStore = sensorDataStore.slice(-MAX_STORE_SIZE);
    }
    
    console.log('📊 Received sensor data:', {
      ax: sensorData.ax,
      ay: sensorData.ay,
      az: sensorData.az,
      timestamp: sensorData.receivedAt
    });
    
    res.json({ 
      success: true, 
      message: 'Data received',
      id: sensorData.id 
    });
  } catch (error) {
    console.error('Error processing sensor data:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Endpoint to retrieve latest sensor data
app.get('/api/sensor-data', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const latest = sensorDataStore.slice(-limit);
    
    res.json({
      success: true,
      count: latest.length,
      data: latest
    });
  } catch (error) {
    console.error('Error retrieving sensor data:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Endpoint to get the most recent sensor reading
app.get('/api/sensor-data/latest', (req, res) => {
  try {
    const latest = sensorDataStore[sensorDataStore.length - 1];
    
    if (!latest) {
      return res.status(404).json({ 
        success: false, 
        message: 'No data available' 
      });
    }
    
    res.json({
      success: true,
      data: latest
    });
  } catch (error) {
    console.error('Error retrieving latest sensor data:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Clear stored data (for testing)
app.delete('/api/sensor-data', (req, res) => {
  sensorDataStore = [];
  res.json({ success: true, message: 'Data cleared' });
});

// Get statistics
app.get('/api/stats', (req, res) => {
  res.json({
    success: true,
    stats: {
      totalReadings: sensorDataStore.length,
      oldestReading: sensorDataStore[0]?.receivedAt || null,
      newestReading: sensorDataStore[sensorDataStore.length - 1]?.receivedAt || null
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 ZenSleep Backend Server running on port ${PORT}`);
  console.log(`📡 Webhook endpoint: http://localhost:${PORT}/api/sensor-data`);
  console.log(`📊 Data retrieval: http://localhost:${PORT}/api/sensor-data/latest`);
});

