require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const seedDatabase = require('./seed');
const authRoutes = require('./routes/authRoutes');
const songsRoutes = require('./routes/songsRoutes');
const discoverRoutes = require('./routes/discoverRoutes');
const playlistsRoutes = require('./routes/playlistsRoutes');
const libraryRoutes = require('./routes/libraryRoutes');
const statsRoutes = require('./routes/statsRoutes');
const historyRoutes = require('./routes/historyRoutes');
const preferencesRoutes = require('./routes/preferencesRoutes');
const momentsRoutes = require('./routes/momentsRoutes');
const roomsRoutes = require('./routes/roomsRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sonicpulse_db';

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SonicPulse API is running',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/songs', songsRoutes);
app.use('/api/discover', discoverRoutes);
app.use('/api/playlists', playlistsRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/preferences', preferencesRoutes);
app.use('/api/moments', momentsRoutes);
app.use('/api/rooms', roomsRoutes);

if (process.env.NODE_ENV === 'production') {
  const frontendDistPath = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontendDistPath));
  app.get('/{*path}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`SonicPulse backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
