const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const scheduleStockCheck = require('./services/cronJobs');

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/inventory', require('./routes/inventory'));
app.use('/api/orders', require('./routes/orders'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Pizza App API running' }));

// Start cron jobs
scheduleStockCheck();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🍕 Pizza App Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
});
