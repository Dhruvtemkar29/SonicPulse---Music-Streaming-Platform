const mongoose = require('mongoose');

const savedItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemType: { type: String, enum: ['song', 'playlist'], required: true },
    songId: { type: mongoose.Schema.Types.ObjectId, ref: 'Song' },
    playlistId: { type: mongoose.Schema.Types.ObjectId, ref: 'Playlist' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SavedItem', savedItemSchema);
