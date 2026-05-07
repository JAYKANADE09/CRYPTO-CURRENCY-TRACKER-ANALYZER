const { getCachedPrices } = require('../services/priceRefresher');
const Watchlist = require('../models/Watchlist');

// Check price alerts against live prices and emit to user's socket room
const checkAlerts = async (io, prices) => {
  try {
    const watchlists = await Watchlist.find({ 'coins.alerts': { $elemMatch: { triggered: false } } });
    for (const wl of watchlists) {
      let changed = false;
      for (const coin of wl.coins) {
        const liveCoin  = prices.find(p => p.id === coin.coinId);
        const livePrice = liveCoin?.current_price;
        if (!livePrice) continue;
        for (const alert of coin.alerts) {
          if (alert.triggered) continue;
          const hit =
            (alert.type === 'above' && livePrice >= alert.targetPrice) ||
            (alert.type === 'below' && livePrice <= alert.targetPrice);
          if (hit) {
            alert.triggered = true;
            changed = true;
            io.emit(`alert_${wl.user}`, {
              coinId:      coin.coinId,
              name:        coin.name,
              symbol:      coin.symbol,
              type:        alert.type,
              targetPrice: alert.targetPrice,
              livePrice,
            });
            console.log(`[Alert] ${coin.name} ${alert.type} $${alert.targetPrice} triggered`);
          }
        }
      }
      if (changed) await wl.save();
    }
  } catch (err) {
    console.error('[Alert check error]', err.message);
  }
};

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Send cached prices immediately on connect
    const cached = getCachedPrices();
    if (cached && cached.length > 0) {
      socket.emit('priceUpdate', { coins: cached, updatedAt: new Date() });
    }

    socket.on('requestPrices', () => {
      const prices = getCachedPrices();
      socket.emit('priceUpdate', { coins: prices, updatedAt: new Date() });
    });

    socket.on('disconnect', (reason) => {
      console.log(`[Socket] Disconnected: ${socket.id} (${reason})`);
    });
  });
};

module.exports = { socketHandler, checkAlerts };
