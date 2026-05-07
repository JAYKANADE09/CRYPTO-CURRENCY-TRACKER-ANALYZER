const {
  getTopCoins, getCoinDetail, getCoinHistory,
  getPrices, searchCoins, getUSDtoINR,
} = require('../services/coinGeckoService');

const {
  getCachedPrices, getLastUpdated,
  isApiReachable, setCachedPrices,
} = require('../services/priceRefresher');

// GET /api/crypto/markets
const getMarkets = async (req, res, next) => {
  try {
    const { currency = 'usd', limit = 20 } = req.query;
    const cached = getCachedPrices();

    if (!cached || cached.length === 0) {
      console.log('[Markets] Cache empty — fetching live from CoinGecko...');
      try {
        const coins = await getTopCoins(currency.toLowerCase(), parseInt(limit));
        setCachedPrices(coins);
        return res.json({ coins, updatedAt: new Date(), fromCache: false });
      } catch (fetchErr) {
        const status = fetchErr.response?.status;
        const msg    = fetchErr.response?.data?.error || fetchErr.message;
        console.error(`[Markets] CoinGecko error ${status}:`, msg);
        return res.status(503).json({
          message: status === 429
            ? 'CoinGecko rate limit hit. Please add a free API key in server/.env (COINGECKO_API_KEY).'
            : `CoinGecko API error (${status || 'NETWORK'}): ${msg}`,
          coins: [],
        });
      }
    }

    return res.json({ coins: cached, updatedAt: getLastUpdated(), fromCache: true });
  } catch (error) {
    next(error);
  }
};

// GET /api/crypto/coin/:id
const getCoin = async (req, res, next) => {
  try {
    const coin = await getCoinDetail(req.params.id);
    res.json(coin);
  } catch (error) {
    const status = error.response?.status;
    console.error(`[CoinDetail] Error ${status}:`, error.message);
    if (status === 404) return res.status(404).json({ message: 'Coin not found.' });
    if (status === 429) return res.status(429).json({ message: 'CoinGecko rate limit. Add COINGECKO_API_KEY to server/.env.' });
    next(error);
  }
};

// GET /api/crypto/history/:id?days=7&currency=usd
const getHistory = async (req, res, next) => {
  try {
    const { days = 7, currency = 'usd' } = req.query;
    const { id } = req.params;

    console.log(`[History] Fetching ${id} — ${days}d — ${currency}`);

    const history = await getCoinHistory(id, parseInt(days), currency.toLowerCase());

    if (!history || history.length === 0) {
      return res.status(200).json([]); // empty but not error
    }

    console.log(`[History] Got ${history.length} data points for ${id}`);
    res.json(history);
  } catch (error) {
    const status = error.response?.status;
    const msg    = error.response?.data?.error || error.message;
    console.error(`[History] CoinGecko error ${status}:`, msg);

    if (status === 429) {
      return res.status(429).json({
        message: 'CoinGecko rate limit hit. Please wait 60 seconds or add COINGECKO_API_KEY to server/.env.',
      });
    }
    if (status === 404) {
      return res.status(404).json({ message: 'No history data for this coin.' });
    }
    next(error);
  }
};

// GET /api/crypto/prices
const getPricesBulk = async (req, res, next) => {
  try {
    const { ids = '' } = req.query;
    if (!ids) return res.status(400).json({ message: 'Please provide coin ids.' });
    const coinIds = ids.split(',').map((id) => id.trim()).filter(Boolean);
    const prices  = await getPrices(coinIds, ['usd', 'inr']);
    res.json(prices);
  } catch (error) {
    next(error);
  }
};

// GET /api/crypto/search
const search = async (req, res, next) => {
  try {
    const { q = '' } = req.query;
    if (q.length < 1) return res.json([]);
    const results = await searchCoins(q);
    res.json(results);
  } catch (error) {
    next(error);
  }
};

// GET /api/crypto/fx
const getFxRate = async (req, res) => {
  try {
    const rate = await getUSDtoINR();
    res.json({ rate, base: 'USD', target: 'INR', updatedAt: new Date() });
  } catch {
    res.json({ rate: 83.5, base: 'USD', target: 'INR' });
  }
};

// GET /api/crypto/status
const getApiStatus = async (req, res) => {
  res.json({
    cacheSize:    getCachedPrices().length,
    lastUpdated:  getLastUpdated(),
    apiReachable: isApiReachable(),
  });
};

module.exports = { getMarkets, getCoin, getHistory, getPricesBulk, search, getFxRate, getApiStatus };
