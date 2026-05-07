const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type:       { type: String, enum: ['above', 'below'], required: true },
  targetPrice:{ type: Number, required: true },
  triggered:  { type: Boolean, default: false },
  createdAt:  { type: Date, default: Date.now },
});

const watchItemSchema = new mongoose.Schema({
  coinId: { type: String, required: true },
  symbol: { type: String, required: true, uppercase: true },
  name:   { type: String, required: true },
  image:  { type: String, default: '' },
  alerts: [alertSchema],
  addedAt:{ type: Date, default: Date.now },
});

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    coins: [watchItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Watchlist', watchlistSchema);
