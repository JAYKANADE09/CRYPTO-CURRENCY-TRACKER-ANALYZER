const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coinId:     { type: String, required: true },
  symbol:     { type: String, required: true },
  name:       { type: String, required: true },
  image:      { type: String, default: '' },
  type:       { type: String, enum: ['BUY', 'SELL'], required: true },
  quantity:   { type: Number, required: true },
  price:      { type: Number, required: true },
  totalValue: { type: Number, required: true },
  reason:     { type: String, default: '' },
  outcome:    { type: String, enum: ['win', 'loss', 'pending'], default: 'pending' },
  notes:      { type: String, default: '' },
  date:       { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('TradeJournal', tradeSchema);
