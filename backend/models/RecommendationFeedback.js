const mongoose = require('mongoose');

const recommendationFeedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    songId: { type: mongoose.Schema.Types.ObjectId, ref: 'Song', required: true },
    sentiment: { type: String, enum: ['like', 'dislike'], required: true },
  },
  { timestamps: true }
);

recommendationFeedbackSchema.index({ userId: 1, songId: 1 }, { unique: true });

module.exports = mongoose.model('RecommendationFeedback', recommendationFeedbackSchema);