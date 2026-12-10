const express = require('express');
const Song = require('../models/Song');
const RecommendationFeedback = require('../models/RecommendationFeedback');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/discover/recommendations - Smart Music Discovery
router.get('/recommendations', authMiddleware, async (req, res) => {
  try {
    const { mood, activity, genre, shuffle } = req.query;
    const filter = {};
    let dislikedSongIds = [];
    let likedTracks = [];

    if (req.userId) {
      const [dislikes, likes] = await Promise.all([
        RecommendationFeedback.find({ userId: req.userId, sentiment: 'dislike' }).select('songId'),
        RecommendationFeedback.find({ userId: req.userId, sentiment: 'like' }).populate('songId', 'artist genre mood activity'),
      ]);
      dislikedSongIds = dislikes.map((entry) => entry.songId);
      likedTracks = likes.map((entry) => entry.songId).filter(Boolean);
      if (dislikedSongIds.length) filter._id = { $nin: dislikedSongIds };
    }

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
        songs = await Song.find({ $and: [{ $or: orConditions }, ...(dislikedSongIds.length ? [{ _id: { $nin: dislikedSongIds } }] : [])] }).sort({ playCount: -1 });
      }
    }

    if (shuffle === 'true' && songs.length > 1) {
      songs = [...songs].sort(() => Math.random() - 0.5);
    } else if (likedTracks.length) {
      const affinity = (song) => likedTracks.reduce((score, liked) => score +
        (song.artist === liked.artist ? 4 : 0) +
        (song.genre === liked.genre ? 2 : 0) +
        (song.mood === liked.mood ? 1 : 0), 0);
      songs.sort((left, right) => affinity(right) - affinity(left) || right.playCount - left.playCount);
    }

    const data = songs.map((song) => {
      let recommendationReason = 'Popular with listeners';
      const likedMatch = likedTracks.find((liked) => liked.artist === song.artist)
        || likedTracks.find((liked) => liked.genre === song.genre)
        || likedTracks.find((liked) => liked.mood === song.mood);
      if (likedMatch?.artist === song.artist) recommendationReason = `Because you liked ${likedMatch.artist}`;
      else if (likedMatch?.genre === song.genre) recommendationReason = `Close to tracks you liked in ${song.genre}`;
      else if (likedMatch?.mood === song.mood) recommendationReason = `Similar mood to a track you liked`;
      else if (mood && mood !== 'All' && song.mood === mood) recommendationReason = `Matches your ${mood.toLowerCase()} mood`;
      else if (activity && activity !== 'All' && song.activity === activity) recommendationReason = `Picked for ${activity.toLowerCase()}`;
      else if (genre && genre !== 'All' && song.genre === genre) recommendationReason = `From your ${genre} selection`;
      return { ...song.toObject(), recommendationReason };
    });
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommendations',
      error: error.message,
    });
  }
});

router.post('/feedback', authMiddleware, async (req, res) => {
  try {
    const { songId, sentiment } = req.body;
    if (!req.userId || !songId || !['like', 'dislike'].includes(sentiment)) {
      return res.status(400).json({ success: false, message: 'A song and valid feedback are required' });
    }
    const feedback = await RecommendationFeedback.findOneAndUpdate(
      { userId: req.userId, songId },
      { sentiment },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ success: true, data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save recommendation feedback', error: error.message });
  }
});

module.exports = router;
