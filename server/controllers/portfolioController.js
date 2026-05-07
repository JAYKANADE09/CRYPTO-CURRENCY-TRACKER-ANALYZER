const Portfolio = require('../models/Portfolio');
const { getPrices } = require('../services/coinGeckoService');

// GET /api/portfolio  — get user portfolio with live P&L
const getPortfolio = async (req, res, next) => {
  try {
    let portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) {
      portfolio = await Portfolio.create({ user: req.user._id, holdings: [] });
    }

    if (portfolio.holdings.length === 0) {
      return res.json({ holdings: [], summary: { totalInvested: 0, currentValue: 0, totalPnL: 0, totalPnLPercent: 0 } });
    }

    // Fetch live prices for all held coins
    const coinIds = [...new Set(portfolio.holdings.map((h) => h.coinId))];
    const prices = await getPrices(coinIds, ['usd', 'inr']);

    let totalInvested = 0;
    let currentValue = 0;

    const holdings = portfolio.holdings.map((h) => {
      const liveUSD = prices[h.coinId]?.usd || 0;
      const liveINR = prices[h.coinId]?.inr || 0;
      const change24h = prices[h.coinId]?.usd_24h_change || 0;
      const investedUSD = h.quantity * h.buyPrice;
      const currentUSD = h.quantity * liveUSD;
      const pnlUSD = currentUSD - investedUSD;
      const pnlPercent = investedUSD > 0 ? ((pnlUSD / investedUSD) * 100) : 0;

      totalInvested += investedUSD;
      currentValue += currentUSD;

      return {
        _id: h._id,
        coinId: h.coinId,
        symbol: h.symbol,
        name: h.name,
        image: h.image,
        quantity: h.quantity,
        buyPrice: h.buyPrice,
        buyDate: h.buyDate,
        currentPriceUSD: liveUSD,
        currentPriceINR: liveINR,
        investedUSD,
        currentValueUSD: currentUSD,
        pnlUSD: parseFloat(pnlUSD.toFixed(2)),
        pnlPercent: parseFloat(pnlPercent.toFixed(2)),
        change24h: parseFloat(change24h.toFixed(2)),
      };
    });

    const totalPnL = currentValue - totalInvested;
    const totalPnLPercent = totalInvested > 0 ? ((totalPnL / totalInvested) * 100) : 0;

    res.json({
      holdings,
      summary: {
        totalInvested: parseFloat(totalInvested.toFixed(2)),
        currentValue: parseFloat(currentValue.toFixed(2)),
        totalPnL: parseFloat(totalPnL.toFixed(2)),
        totalPnLPercent: parseFloat(totalPnLPercent.toFixed(2)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/portfolio/add
const addHolding = async (req, res, next) => {
  try {
    const { coinId, symbol, name, image, quantity, buyPrice, buyDate } = req.body;

    if (!coinId || !symbol || !name || !quantity || !buyPrice) {
      return res.status(400).json({ message: 'coinId, symbol, name, quantity and buyPrice are required.' });
    }

    let portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) {
      portfolio = await Portfolio.create({ user: req.user._id, holdings: [] });
    }

    portfolio.holdings.push({ coinId, symbol, name, image: image || '', quantity, buyPrice, buyDate: buyDate || Date.now() });
    await portfolio.save();

    res.status(201).json({ message: 'Holding added successfully.', holdings: portfolio.holdings });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/portfolio/:holdingId
const removeHolding = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) return res.status(404).json({ message: 'Portfolio not found.' });

    const holding = portfolio.holdings.id(req.params.holdingId);
    if (!holding) return res.status(404).json({ message: 'Holding not found.' });

    portfolio.holdings.pull(req.params.holdingId);
    await portfolio.save();

    res.json({ message: 'Holding removed.', holdings: portfolio.holdings });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPortfolio, addHolding, removeHolding };
