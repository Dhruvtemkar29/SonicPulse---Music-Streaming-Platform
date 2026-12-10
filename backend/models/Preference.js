const mongoose = require('mongoose');

const preferenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    favoriteMoods: [{ type: String }],
    favoriteActivities: [{ type: String }],
    favoriteGenres: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Preference', preferenceSchema);
