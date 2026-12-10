const express = require('express');
const Song = require('../models/Song');

const router = express.Router();

// GET /api/songs - Fetch songs with optional search, genre, mood, activity, featured filters
router.get('/', async (req, res) => {
  try {
    const { search, genre, mood, activity, featured } = req.query;
    const filter = {};

    if (genre && genre !== 'All') filter.genre = genre;
    if (mood && mood !== 'All') filter.mood = mood;
    if (activity && activity !== 'All') filter.activity = activity;
    if (featured === 'true') filter.featured = true;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { artist: regex }, { album: regex }, { genre: regex }];
    }

    const songs = await Song.find(filter).sort({ playCount: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: songs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch songs', error: error.message });
  }
});

module.exports = router;
