# ZenSleep Backend Server

Backend server to receive webhook data from ESP32 and serve it to the frontend.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the server:**
   ```bash
   npm start
   ```

   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Update Arduino code:**
   - Set `webhookURL` in `arduino/zensleep_nat_web/zensleep_nat_web.ino` to:
     - Local: `http://YOUR_COMPUTER_IP:3001/api/sensor-data`
     - Production: `https://your-deployed-url.com/api/sensor-data`

## API Endpoints

- `POST /api/sensor-data` - Receive sensor data from ESP32
- `GET /api/sensor-data/latest` - Get the most recent sensor reading
- `GET /api/sensor-data?limit=100` - Get recent sensor data (default: 100)
- `GET /api/stats` - Get server statistics
- `GET /health` - Health check
- `DELETE /api/sensor-data` - Clear stored data (for testing)

## Deployment Options

See `WEBHOOK_SETUP_GUIDE.md` in the root directory for detailed deployment instructions.

