const express = require('express');
const SavedItem = require('../models/SavedItem');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/library - Get all saved songs and playlists for current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (!req.userId) return res.status(200).json({ success: true, data: [] });

    const items = await SavedItem.find({ userId: req.userId })
      .populate('songId')
      .populate({ path: 'playlistId', populate: { path: 'songs' } })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch library', error: error.message });
  }
});

// POST /api/library - Save a song or playlist
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { itemType, songId, playlistId } = req.body;
    if (!req.userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const query = { userId: req.userId, itemType };
    if (itemType === 'song') query.songId = songId;
    if (itemType === 'playlist') query.playlistId = playlistId;

    const existing = await SavedItem.findOne(query);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Already saved in your library' });
    }

    const saved = await SavedItem.create(query);
    const populated = await SavedItem.findById(saved._id)
      .populate('songId')
      .populate({ path: 'playlistId', populate: { path: 'songs' } });

    res.status(201).json({ success: true, message: 'Saved to library', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save item', error: error.message });
  }
});

// DELETE /api/library/:id - Remove a saved item
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await SavedItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Saved item not found' });
    }
    res.status(200).json({ success: true, message: 'Removed from library' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove item', error: error.message });
  }
});

module.exports = router;
