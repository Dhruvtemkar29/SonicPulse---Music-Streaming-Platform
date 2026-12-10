const express = require('express');
const Preference = require('../models/Preference');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/preferences
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (!req.userId) return res.status(200).json({ success: true, data: null });
    const pref = await Preference.findOne({ userId: req.userId });
    res.status(200).json({ success: true, data: pref });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch preferences', error: error.message });
  }
});

// PUT /api/preferences
router.put('/', authMiddleware, async (req, res) => {
  try {
    const { favoriteMoods, favoriteActivities, favoriteGenres } = req.body;
    if (!req.userId) return res.status(401).json({ success: false, message: 'Authentication required' });

    const pref = await Preference.findOneAndUpdate(
      { userId: req.userId },
      { favoriteMoods, favoriteActivities, favoriteGenres },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, message: 'Preferences saved', data: pref });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save preferences', error: error.message });
  }
});

module.exports = router;
