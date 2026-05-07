const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema(
  {
    coinId: { type: String, required: true },
    symbol: { type: String, required: true, uppercase: true },
    name:   { type: String, required: true },
    image:  { type: String, default: '' },
    quantity:  { type: Number, required: true, min: [0, 'Quantity cannot be negative'] },
    buyPrice:  { type: Number, required: true, min: [0, 'Buy price cannot be negative'] },
    buyDate:   { type: Date, default: Date.now },
  },
  { _id: true }
);

const portfolioSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    holdings: [holdingSchema],
  },
  { timestamps: true }
);

// Virtual: total invested
portfolioSchema.virtual('totalInvested').get(function () {
  return this.holdings.reduce((sum, h) => sum + h.quantity * h.buyPrice, 0);
});

module.exports = mongoose.model('Portfolio', portfolioSchema);
