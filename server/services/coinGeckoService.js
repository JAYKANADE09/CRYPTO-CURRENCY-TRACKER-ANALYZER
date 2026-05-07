const axios = require('axios');

// CoinGecko free Demo API key (register free at coingecko.com/api to get yours)
// Works without key too but may get 429 - add yours in .env as COINGECKO_API_KEY
const API_KEY = process.env.COINGECKO_API_KEY || '';

const cgClient = axios.create({
  baseURL: 'https://api.coingecko.com/api/v3',
  timeout: 20000,
  headers: {
    'Accept': 'application/json',
    ...(API_KEY ? { 'x-cg-demo-api-key': API_KEY } : {}),
  },
});

// Add response interceptor for detailed logging
cgClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const msg    = err.response?.data?.error || err.message;
    console.error(`[CoinGecko] ${status || 'NETWORK'} error: ${msg}`);
    throw err;
  }
);

// Retry helper — waits longer on 429
const withRetry = async (fn, retries = 3, delayMs = 3000) => {
  try {
    return await fn();
  } catch (err) {
    const status = err.response?.status;
    if (retries > 0 && (status === 429 || status === 503 || err.code === 'ECONNABORTED')) {
      console.log(`[CoinGecko] Retrying after ${delayMs}ms... (${retries} left)`);
      await new Promise((r) => setTimeout(r, delayMs));
      return withRetry(fn, retries - 1, delayMs * 1.5);
    }
    throw err;
  }
};

// ── 1. Top coins ─────────────────────────────────────────────────────────────
const getTopCoins = async (currency = 'usd', perPage = 20, page = 1) => {
  return withRetry(() =>
    cgClient.get('/coins/markets', {
      params: {
        vs_currency: currency,
        order: 'market_cap_desc',
        per_page: perPage,
        page,
        sparkline: true,
        price_change_percentage: '1h,24h,7d',
      },
    }).then((r) => r.data)
  );
};

// ── 2. Coin detail ────────────────────────────────────────────────────────────
const getCoinDetail = async (coinId) => {
  return withRetry(() =>
    cgClient.get(`/coins/${coinId}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
        sparkline: false,
      },
    }).then((r) => {
      const d = r.data;
      return {
        id:                 d.id,
        name:               d.name,
        symbol:             d.symbol.toUpperCase(),
        image:              d.image?.large || '',
        description:        d.description?.en?.split('. ')[0] || '',
        current_price_usd:  d.market_data?.current_price?.usd  || 0,
        current_price_inr:  d.market_data?.current_price?.inr  || 0,
        market_cap_usd:     d.market_data?.market_cap?.usd     || 0,
        market_cap_rank:    d.market_cap_rank,
        total_volume_usd:   d.market_data?.total_volume?.usd   || 0,
        price_change_24h:   d.market_data?.price_change_percentage_24h  || 0,
        price_change_7d:    d.market_data?.price_change_percentage_7d   || 0,
        price_change_30d:   d.market_data?.price_change_percentage_30d  || 0,
        ath_usd:            d.market_data?.ath?.usd             || 0,
        ath_date:           d.market_data?.ath_date?.usd        || '',
        circulating_supply: d.market_data?.circulating_supply   || 0,
        max_supply:         d.market_data?.max_supply           || null,
        total_supply:       d.market_data?.total_supply         || 0,
        homepage:           d.links?.homepage?.[0]              || '',
      };
    })
  );
};

// ── 3. Historical chart data ───────────────────────────────────────────────────
const getCoinHistory = async (coinId, days = 7, currency = 'usd') => {
  return withRetry(() =>
    cgClient.get(`/coins/${coinId}/market_chart`, {
      params: { vs_currency: currency, days, interval: days <= 1 ? 'hourly' : 'daily' },
    }).then((r) => {
      const { prices, total_volumes, market_caps } = r.data;
      return prices.map(([timestamp, price], i) => ({
        date:      new Date(timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        timestamp,
        price:     parseFloat(price.toFixed(6)),
        volume:    parseFloat((total_volumes[i]?.[1] || 0).toFixed(0)),
        marketCap: parseFloat((market_caps[i]?.[1]  || 0).toFixed(0)),
      }));
    })
  );
};

// ── 4. Bulk simple prices ──────────────────────────────────────────────────────
const getPrices = async (coinIds = [], currencies = ['usd', 'inr']) => {
  if (!coinIds.length) return {};
  return withRetry(() =>
    cgClient.get('/simple/price', {
      params: {
        ids:               coinIds.join(','),
        vs_currencies:     currencies.join(','),
        include_24hr_change: true,
        include_market_cap:  true,
      },
    }).then((r) => r.data)
  );
};

// ── 5. Search ──────────────────────────────────────────────────────────────────
const searchCoins = async (query) => {
  return withRetry(() =>
    cgClient.get('/search', { params: { query } }).then((r) =>
      r.data.coins.slice(0, 10).map((c) => ({
        id:              c.id,
        name:            c.name,
        symbol:          c.symbol.toUpperCase(),
        thumb:           c.thumb,
        market_cap_rank: c.market_cap_rank,
      }))
    )
  );
};

// ── 6. USD → INR rate ─────────────────────────────────────────────────────────
const getUSDtoINR = async () => {
  try {
    const data = await getPrices(['bitcoin'], ['usd', 'inr']);
    const btcUSD = data?.bitcoin?.usd || 1;
    const btcINR = data?.bitcoin?.inr || 83;
    return parseFloat((btcINR / btcUSD).toFixed(2));
  } catch {
    return 83.5;
  }
};

// ── 7. Ping — check if CoinGecko is reachable ─────────────────────────────────
const pingCoinGecko = async () => {
  try {
    await cgClient.get('/ping');
    return true;
  } catch {
    return false;
  }
};

module.exports = {
  getTopCoins, getCoinDetail, getCoinHistory,
  getPrices, searchCoins, getUSDtoINR, pingCoinGecko,
};
