const express = require('express');
const ListeningMoment = require('../models/ListeningMoment');
const Song = require('../models/Song');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    if (!req.userId) return res.status(200).json({ success: true, data: [] });
    const moments = await ListeningMoment.find({ userId: req.userId })
      .populate('songId')
      .sort({ createdAt: -1 })
      .limit(100);
    res.status(200).json({ success: true, data: moments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch listening moments', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { songId, note, mood = '' } = req.body;
    if (!req.userId || !songId || !note?.trim()) {
      return res.status(400).json({ success: false, message: 'A song and note are required' });
    }
    const song = await Song.findById(songId);
    if (!song) return res.status(404).json({ success: false, message: 'Song not found' });

    const moment = await ListeningMoment.create({ userId: req.userId, songId, note, mood });
    await moment.populate('songId');
    res.status(201).json({ success: true, data: moment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save listening moment', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await ListeningMoment.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Listening moment not found' });
    res.status(200).json({ success: true, message: 'Listening moment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete listening moment', error: error.message });
  }
});

module.exports = router;