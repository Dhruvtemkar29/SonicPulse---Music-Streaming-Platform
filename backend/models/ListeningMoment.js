const mongoose = require('mongoose');

const listeningMomentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    songId: { type: mongoose.Schema.Types.ObjectId, ref: 'Song', required: true },
    note: { type: String, required: true, trim: true, maxlength: 500 },
    mood: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ListeningMoment', listeningMomentSchema);