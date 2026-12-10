const mongoose = require('mongoose');

const listeningRoomSchema = new mongoose.Schema(
  {
    roomCode: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        name: { type: String, required: true },
      },
    ],
    queue: [
      {
        songId: { type: mongoose.Schema.Types.ObjectId, ref: 'Song', required: true },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      },
    ],
    currentSong: { type: mongoose.Schema.Types.ObjectId, ref: 'Song', default: null },
    isPlaying: { type: Boolean, default: false },
    positionSeconds: { type: Number, default: 0 },
    positionUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ListeningRoom', listeningRoomSchema);