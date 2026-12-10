const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Playlist name is required'], trim: true },
    description: { type: String, trim: true, default: 'Curated collection of tracks' },
    category: {
      type: String,
      enum: ['Focus', 'Workout', 'Chill', 'Party', 'Favorites'],
      default: 'Chill',
    },
    coverUrl: {
      type: String,
      default: 'https://images.unsplash.com/photo-1614613535768-55830b5e19d9?auto=format&fit=crop&w=400&q=80',
    },
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Playlist', playlistSchema);
