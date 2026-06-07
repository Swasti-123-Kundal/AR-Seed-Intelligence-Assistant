const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const cropRoutes = require('./routes/cropRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const brandRoutes = require('./routes/brandRoutes');
const searchRoutes = require('./routes/searchRoutes');

dotenv.config();

// Initialize DB conditionally
if (process.env.MONGO_URI && process.env.MONGO_URI !== 'your_mongodb_connection_string_here') {
  connectDB();
} else {
  console.log('No valid MongoDB URI provided. Running with mock data.');
}

const app = express();

const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.get('/api/config', (req, res) => {
  res.json({
    geminiEnabled: !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here')
  });
});

app.get('/api/debug', (req, res) => {
  res.json({
    mongodb: process.env.MONGO_URI && process.env.MONGO_URI !== 'your_mongodb_connection_string_here' ? 'connected' : 'disconnected',
    geminiKey: process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here' ? 'present' : 'missing',
    weatherKey: process.env.WEATHER_API_KEY ? 'present' : 'missing',
    server: 'running'
  });
});

app.use('/api/crop-info', cropRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/searches', searchRoutes);

// Global Error Handler (Catches body-parser or unhandled sync errors)
app.use((err, req, res, next) => {
  console.error('Unhandled Global Error:', err);
  res.status(500).json({
    success: false,
    stage: 'Global Error Handler',
    error: err.message,
    stack: err.stack
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
