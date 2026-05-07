const express = require('express');
const router  = express.Router();
const axios   = require('axios');
const { protect } = require('../middleware/authMiddleware');
const {
  getMarkets, getCoin, getHistory,
  getPricesBulk, search, getFxRate, getApiStatus,
} = require('../controllers/cryptoController');
const { getPredictionSignal } = require('../services/predictionService');

// ── Fully Public (no auth needed) ────────────────────────────────────────────
router.get('/markets',    getMarkets);
router.get('/search',     search);
router.get('/fx',         getFxRate);
router.get('/status',     getApiStatus);
router.get('/history/:id', getHistory);   // ← moved to public so chart works always
router.get('/coin/:id',   getCoin);       // ← moved to public so CoinDetail works

// Fear & Greed Index
router.get('/feargreed', async (req, res) => {
  try {
    const { data } = await axios.get('https://api.alternative.me/fng/?limit=7', { timeout: 10000 });
    res.json(data.data || []);
  } catch (err) {
    console.error('[FearGreed] Failed:', err.message);
    res.json([]);
  }
});

// Crypto news
router.get('/news', async (req, res) => {
  try {
    const { coin = '' } = req.query;
    const url = `https://cryptopanic.com/api/v1/posts/?auth_token=free&kind=news${coin ? `&currencies=${coin}` : ''}`;
    const { data } = await axios.get(url, { timeout: 10000 });
    const news = (data.results || []).slice(0, 10).map((n) => ({
      id:          n.id,
      title:       n.title,
      url:         n.url,
      source:      n.source?.title || 'Unknown',
      publishedAt: n.published_at,
      sentiment:   n.votes?.positive > n.votes?.negative ? 'positive'
                 : n.votes?.negative > n.votes?.positive ? 'negative' : 'neutral',
    }));
    res.json(news);
  } catch (err) {
    console.error('[News] Failed:', err.message);
    res.json([]);
  }
});

// ── Protected (auth required) ─────────────────────────────────────────────────
router.get('/prices', protect, getPricesBulk);

// AI Signal
router.get('/signal/:id', protect, async (req, res, next) => {
  try {
    const signal = await getPredictionSignal(req.params.id);
    res.json(signal);
  } catch (err) { next(err); }
});

module.exports = router;
