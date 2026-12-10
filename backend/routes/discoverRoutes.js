const express = require('express');
const Song = require('../models/Song');

const router = express.Router();

// GET /api/discover/recommendations - Smart Music Discovery
router.get('/recommendations', async (req, res) => {
  try {
    const { mood, activity, genre, shuffle } = req.query;
    const filter = {};

    if (mood && mood !== 'All') filter.mood = mood;
    if (activity && activity !== 'All') filter.activity = activity;
    if (genre && genre !== 'All') filter.genre = genre;

    let songs = await Song.find(filter).sort({ playCount: -1 });

    // If strict combination returns nothing, fall back to any matching criteria
    if (songs.length === 0 && (mood || activity || genre)) {
      const orConditions = [];
      if (mood && mood !== 'All') orConditions.push({ mood });
      if (activity && activity !== 'All') orConditions.push({ activity });
      if (genre && genre !== 'All') orConditions.push({ genre });

      if (orConditions.length > 0) {
        songs = await Song.find({ $or: orConditions }).sort({ playCount: -1 });
      }
    }

    if (shuffle === 'true' && songs.length > 1) {
      songs = [...songs].sort(() => Math.random() - 0.5);
    }

    res.status(200).json({ success: true, data: songs });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommendations',
      error: error.message,
    });
  }
});

module.exports = router;
