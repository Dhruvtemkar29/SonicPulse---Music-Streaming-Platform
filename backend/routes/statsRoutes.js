const express = require('express');
const ListeningHistory = require('../models/ListeningHistory');
const Song = require('../models/Song');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/stats - Aggregate listening statistics for current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const history = req.userId
      ? await ListeningHistory.find({ userId: req.userId }).populate('songId').sort({ playedAt: -1 })
      : [];

    const totalSeconds = history.reduce((sum, entry) => sum + (entry.durationListened || 0), 0);
    const totalPlays = history.length;

    const topSongs = await Song.find().sort({ playCount: -1 }).limit(5);

    const artistCounts = {};
    const genreCounts = {};

    history.forEach((entry) => {
      if (entry.songId) {
        const { artist, genre } = entry.songId;
        artistCounts[artist] = (artistCounts[artist] || 0) + 1;
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      }
    });

    const topArtists = Object.entries(artistCounts)
      .map(([name, plays]) => ({ name, plays }))
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 5);

    const favoriteGenres = Object.entries(genreCounts)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      weeklyMap[key] = { day: days[d.getDay()], minutes: 0, plays: 0 };
    }

    history.forEach((entry) => {
      const key = new Date(entry.playedAt).toISOString().slice(0, 10);
      if (weeklyMap[key]) {
        weeklyMap[key].minutes += Math.round((entry.durationListened || 0) / 60);
        weeklyMap[key].plays += 1;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalMinutes: Math.round(totalSeconds / 60),
        totalPlays,
        topSongs,
        topArtists,
        favoriteGenres,
        weeklyActivity: Object.values(weeklyMap),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats', error: error.message });
  }
});

module.exports = router;
