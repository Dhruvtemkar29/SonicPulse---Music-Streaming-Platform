const crypto = require('crypto');
const express = require('express');
const ListeningRoom = require('../models/ListeningRoom');
const Song = require('../models/Song');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware);

async function getRoom(roomCode) {
  return ListeningRoom.findOne({ roomCode: roomCode.toUpperCase() })
    .populate('currentSong')
    .populate('queue.songId');
}

router.post('/', async (req, res) => {
  try {
    if (!req.userId) return res.status(401).json({ success: false, message: 'Sign in to create a room' });
    const user = await User.findById(req.userId);
    const room = await ListeningRoom.create({
      roomCode: crypto.randomBytes(3).toString('hex').toUpperCase(),
      name: req.body.name?.trim() || 'Listening Room',
      hostId: req.userId,
      participants: [{ userId: req.userId, name: user?.name || 'Listener' }],
    });
    res.status(201).json({ success: true, data: await getRoom(room.roomCode) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create listening room', error: error.message });
  }
});

router.get('/:roomCode', async (req, res) => {
  try {
    const room = await getRoom(req.params.roomCode);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.status(200).json({ success: true, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch room', error: error.message });
  }
});

router.post('/:roomCode/join', async (req, res) => {
  try {
    if (!req.userId) return res.status(401).json({ success: false, message: 'Sign in to join a room' });
    const room = await ListeningRoom.findOne({ roomCode: req.params.roomCode.toUpperCase() });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (!room.participants.some((participant) => participant.userId.equals(req.userId))) {
      const user = await User.findById(req.userId);
      room.participants.push({ userId: req.userId, name: user?.name || 'Listener' });
      await room.save();
    }
    res.status(200).json({ success: true, data: await getRoom(room.roomCode) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to join room', error: error.message });
  }
});

router.post('/:roomCode/queue', async (req, res) => {
  try {
    const room = await ListeningRoom.findOne({ roomCode: req.params.roomCode.toUpperCase() });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (!room.participants.some((participant) => participant.userId.equals(req.userId))) {
      return res.status(403).json({ success: false, message: 'Join this room before adding tracks' });
    }
    const song = await Song.findById(req.body.songId);
    if (!song) return res.status(404).json({ success: false, message: 'Song not found' });
    if (!room.queue.some((item) => item.songId.equals(song._id))) {
      room.queue.push({ songId: song._id, addedBy: req.userId, votes: [req.userId] });
      await room.save();
    }
    res.status(200).json({ success: true, data: await getRoom(room.roomCode) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add track to room', error: error.message });
  }
});

router.post('/:roomCode/vote', async (req, res) => {
  try {
    const room = await ListeningRoom.findOne({ roomCode: req.params.roomCode.toUpperCase() });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (!room.participants.some((participant) => participant.userId.equals(req.userId))) {
      return res.status(403).json({ success: false, message: 'Join this room before voting' });
    }
    const item = room.queue.find((entry) => entry.songId.equals(req.body.songId));
    if (!item) return res.status(404).json({ success: false, message: 'Track is not in this room queue' });
    const voteIndex = item.votes.findIndex((userId) => userId.equals(req.userId));
    if (voteIndex >= 0) item.votes.splice(voteIndex, 1);
    else item.votes.push(req.userId);
    await room.save();
    res.status(200).json({ success: true, data: await getRoom(room.roomCode) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to vote for track', error: error.message });
  }
});

router.put('/:roomCode/playback', async (req, res) => {
  try {
    const room = await ListeningRoom.findOne({ roomCode: req.params.roomCode.toUpperCase() });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (!room.participants.some((participant) => participant.userId.equals(req.userId))) {
      return res.status(403).json({ success: false, message: 'Join this room to control playback' });
    }
    if (req.body.songId && !room.queue.some((item) => item.songId.equals(req.body.songId))) {
      return res.status(400).json({ success: false, message: 'Choose a track from the shared queue' });
    }
    room.currentSong = req.body.songId || null;
    room.isPlaying = Boolean(req.body.isPlaying);
    room.positionSeconds = Math.max(0, Number(req.body.positionSeconds) || 0);
    room.positionUpdatedAt = new Date();
    await room.save();
    res.status(200).json({ success: true, data: await getRoom(room.roomCode) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update room playback', error: error.message });
  }
});

module.exports = router;