const Watchlist = require('../models/Watchlist');

// GET /api/watchlist
const getWatchlist = async (req, res, next) => {
  try {
    let watchlist = await Watchlist.findOne({ user: req.user._id });
    if (!watchlist) {
      watchlist = await Watchlist.create({ user: req.user._id, coins: [] });
    }
    res.json(watchlist.coins);
  } catch (error) {
    next(error);
  }
};

// POST /api/watchlist/add
const addToWatchlist = async (req, res, next) => {
  try {
    const { coinId, symbol, name, image } = req.body;

    if (!coinId || !symbol || !name) {
      return res.status(400).json({ message: 'coinId, symbol and name are required.' });
    }

    let watchlist = await Watchlist.findOne({ user: req.user._id });
    if (!watchlist) {
      watchlist = await Watchlist.create({ user: req.user._id, coins: [] });
    }

    const exists = watchlist.coins.find((c) => c.coinId === coinId);
    if (exists) return res.status(400).json({ message: 'Coin already in watchlist.' });

    watchlist.coins.push({ coinId, symbol, name, image: image || '', alerts: [] });
    await watchlist.save();

    res.status(201).json({ message: 'Added to watchlist.', coins: watchlist.coins });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/watchlist/:coinId
const removeFromWatchlist = async (req, res, next) => {
  try {
    const watchlist = await Watchlist.findOne({ user: req.user._id });
    if (!watchlist) return res.status(404).json({ message: 'Watchlist not found.' });

    watchlist.coins = watchlist.coins.filter((c) => c.coinId !== req.params.coinId);
    await watchlist.save();

    res.json({ message: 'Removed from watchlist.', coins: watchlist.coins });
  } catch (error) {
    next(error);
  }
};

// POST /api/watchlist/:coinId/alert
const addAlert = async (req, res, next) => {
  try {
    const { type, targetPrice } = req.body;
    if (!type || !targetPrice) {
      return res.status(400).json({ message: 'type (above/below) and targetPrice are required.' });
    }

    const watchlist = await Watchlist.findOne({ user: req.user._id });
    if (!watchlist) return res.status(404).json({ message: 'Watchlist not found.' });

    const coin = watchlist.coins.find((c) => c.coinId === req.params.coinId);
    if (!coin) return res.status(404).json({ message: 'Coin not in watchlist.' });

    coin.alerts.push({ type, targetPrice });
    await watchlist.save();

    res.status(201).json({ message: 'Alert added.', alerts: coin.alerts });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWatchlist, addToWatchlist, removeFromWatchlist, addAlert };
