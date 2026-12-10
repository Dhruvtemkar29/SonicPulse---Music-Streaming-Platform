const express = require('express');
const ListeningHistory = require('../models/ListeningHistory');
const Song = require('../models/Song');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/history - Get recently played songs for current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (!req.userId) return res.status(200).json({ success: true, data: [] });

    const requestedLimit = Number.parseInt(req.query.limit, 10) || 12;
    const limit = Math.min(250, Math.max(1, requestedLimit));
    const history = await ListeningHistory.find({ userId: req.userId })
      .populate('songId')
      .sort({ playedAt: -1 })
      .limit(limit);

    res.status(200).json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch history', error: error.message });
  }
});

// POST /api/history - Record a song play
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { songId, durationListened } = req.body;
    if (!req.userId || !songId) {
      return res.status(400).json({ success: false, message: 'songId is required' });
    }

    const song = await Song.findByIdAndUpdate(
      songId,
      { $inc: { playCount: 1 } },
      { new: true }
    );

    const entry = await ListeningHistory.create({
      userId: req.userId,
      songId,
      durationListened: durationListened || song?.durationSeconds || 180,
    });

    res.status(201).json({ success: true, data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to record history', error: error.message });
  }
});

module.exports = router;
