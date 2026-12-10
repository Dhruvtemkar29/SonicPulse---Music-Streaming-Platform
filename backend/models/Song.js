const mongoose = require('mongoose');

const songSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    album: { type: String, required: true, trim: true },
    genre: {
      type: String,
      required: true,
      enum: ['Pop', 'Rock', 'Lo-fi', 'Classical', 'Hip-Hop'],
    },
    mood: {
      type: String,
      required: true,
      enum: ['Happy', 'Sad', 'Relaxed', 'Energetic'],
    },
    activity: {
      type: String,
      required: true,
      enum: ['Studying', 'Gym', 'Travelling', 'Working'],
    },
    durationSeconds: { type: Number, required: true, default: 180 },
    coverUrl: { type: String, required: true },
    audioUrl: { type: String, required: true },
    lyrics: {
      type: String,
      default:
        'Instrumental / Demo track.\n\nFeel the rhythm in the night,\nEvery frequency burning bright.\nLet the melody carry you away,\nInto the sound of a brand new day.',
    },
    playCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Song', songSchema);
