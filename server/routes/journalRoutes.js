const express      = require('express');
const router       = express.Router();
const { protect }  = require('../middleware/authMiddleware');
const TradeJournal = require('../models/TradeJournal');

// GET /api/journal
router.get('/', protect, async (req, res, next) => {
  try {
    const trades = await TradeJournal.find({ user: req.user._id }).sort({ date: -1 });
    res.json(trades);
  } catch (err) { next(err); }
});

// POST /api/journal
router.post('/', protect, async (req, res, next) => {
  try {
    const { coinId, symbol, name, image, type, quantity, price, reason, outcome, notes, date } = req.body;
    if (!coinId || !type || !quantity || !price)
      return res.status(400).json({ message: 'coinId, type, quantity and price are required.' });
    const trade = await TradeJournal.create({
      user: req.user._id,
      coinId, symbol, name, image: image || '',
      type, quantity, price,
      totalValue: quantity * price,
      reason:  reason  || '',
      outcome: outcome || 'pending',
      notes:   notes   || '',
      date:    date    || Date.now(),
    });
    res.status(201).json(trade);
  } catch (err) { next(err); }
});

// DELETE /api/journal/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const trade = await TradeJournal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!trade) return res.status(404).json({ message: 'Trade not found.' });
    res.json({ message: 'Trade deleted.' });
  } catch (err) { next(err); }
});

module.exports = router;
