const express = require('express');
const Playlist = require('../models/Playlist');

const router = express.Router();

// GET /api/playlists - List playlists with optional search, category, sort
router.get('/', async (req, res) => {
  try {
    const { search, category, sort } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = category;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'name') sortOption = { name: 1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const playlists = await Playlist.find(filter).populate('songs').sort(sortOption);
    res.status(200).json({ success: true, data: playlists });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch playlists', error: error.message });
  }
});

// POST /api/playlists - Create a new playlist
router.post('/', async (req, res) => {
  try {
    const { name, description, category, coverUrl, songs } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Playlist name is required' });
    }

    const playlist = await Playlist.create({
      name: name.trim(),
      description: description?.trim() || 'Curated collection of tracks',
      category: category || 'Chill',
      coverUrl:
        coverUrl ||
        'https://images.unsplash.com/photo-1614613535768-55830b5e19d9?auto=format&fit=crop&w=400&q=80',
      songs: Array.isArray(songs) ? songs : [],
    });

    const populated = await playlist.populate('songs');
    res.status(201).json({ success: true, message: 'Playlist created', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create playlist', error: error.message });
  }
});

// PUT /api/playlists/:id - Rename, update category, or add/remove songs (with duplicate check)
router.put('/:id', async (req, res) => {
  try {
    const { name, description, category, addSongId, removeSongId } = req.body;
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ success: false, message: 'Playlist name cannot be empty' });
      }
      playlist.name = name.trim();
    }
    if (description !== undefined) playlist.description = description.trim();
    if (category !== undefined) playlist.category = category;

    if (addSongId) {
      const exists = playlist.songs.some((id) => id.toString() === addSongId);
      if (exists) {
        return res.status(409).json({
          success: false,
          message: 'This song is already in the playlist',
        });
      }
      playlist.songs.push(addSongId);
    }

    if (removeSongId) {
      playlist.songs = playlist.songs.filter((id) => id.toString() !== removeSongId);
    }

    await playlist.save();
    const populated = await playlist.populate('songs');
    res.status(200).json({ success: true, message: 'Playlist updated', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update playlist', error: error.message });
  }
});

// DELETE /api/playlists/:id - Delete a playlist
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Playlist.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }
    res.status(200).json({ success: true, message: 'Playlist deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete playlist', error: error.message });
  }
});

module.exports = router;
