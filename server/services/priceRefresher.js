const cron = require('node-cron');
const { getTopCoins, pingCoinGecko } = require('./coinGeckoService');

let cachedPrices = [];
let lastUpdated  = null;
let apiReachable = true;

const getCachedPrices  = () => cachedPrices;
const getLastUpdated   = () => lastUpdated;
const isApiReachable   = () => apiReachable;

// Set cached prices from outside (used if fresh fetch done in controller)
const setCachedPrices = (data) => {
  cachedPrices = data;
  lastUpdated  = new Date();
};

const startPriceRefresher = (io) => {
  const { checkAlerts } = require('../socket/socketHandler');

  const fetchAndBroadcast = async () => {
    try {
      const coins   = await getTopCoins('usd', 20);
      cachedPrices  = coins;
      lastUpdated   = new Date();
      apiReachable  = true;
      io.emit('priceUpdate', { coins: cachedPrices, updatedAt: lastUpdated });
      await checkAlerts(io, cachedPrices);
      console.log(`[CRON] Prices refreshed at ${lastUpdated.toLocaleTimeString()} — ${coins.length} coins`);
    } catch (err) {
      apiReachable = false;
      console.error('[CRON] Price refresh failed:', err.response?.status || err.message);
      // Still broadcast last known prices so UI doesn't go blank
      if (cachedPrices.length > 0) {
        io.emit('priceUpdate', { coins: cachedPrices, updatedAt: lastUpdated, stale: true });
      }
    }
  };

  // Initial fetch — with a small delay so server is fully ready
  setTimeout(async () => {
    console.log('[CRON] Checking CoinGecko reachability...');
    const alive = await pingCoinGecko();
    console.log(`[CRON] CoinGecko ping: ${alive ? '✅ reachable' : '❌ unreachable'}`);
    if (alive) await fetchAndBroadcast();
    else console.log('[CRON] Will retry on next cron tick');
  }, 3000);

  // Refresh every 60 seconds
  cron.schedule('*/60 * * * * *', fetchAndBroadcast);

  console.log('✅ Price refresher cron started (every 60s)');
};

module.exports = { startPriceRefresher, getCachedPrices, getLastUpdated, isApiReachable, setCachedPrices };
