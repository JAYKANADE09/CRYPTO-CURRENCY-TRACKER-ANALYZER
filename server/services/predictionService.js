const { getCoinHistory } = require('./coinGeckoService');

const calcSMA = (prices, period) => {
  if (prices.length < period) return null;
  const slice = prices.slice(-period);
  return slice.reduce((s, p) => s + p, 0) / period;
};

const calcRSI = (prices, period = 14) => {
  if (prices.length < period + 1) return null;
  const changes = prices.slice(-period - 1)
    .map((p, i, arr) => (i === 0 ? 0 : p - arr[i - 1]))
    .slice(1);
  const gains  = changes.filter(c => c > 0).reduce((s, c) => s + c, 0) / period;
  const losses = Math.abs(changes.filter(c => c < 0).reduce((s, c) => s + c, 0)) / period;
  if (losses === 0) return 100;
  const rs = gains / losses;
  return parseFloat((100 - 100 / (1 + rs)).toFixed(2));
};

exports.getPredictionSignal = async (coinId) => {
  try {
    const history = await getCoinHistory(coinId, 30, 'usd');
    const prices  = history.map(h => h.price);

    const sma7         = calcSMA(prices, 7);
    const sma25        = calcSMA(prices, 25);
    const rsi          = calcRSI(prices, 14);
    const currentPrice = prices[prices.length - 1];

    let signal     = 'neutral';
    let confidence = 50;
    let reasons    = [];

    if (rsi !== null) {
      if (rsi < 30)      { signal = 'bullish'; confidence += 20; reasons.push(`RSI ${rsi} — oversold (potential reversal up)`); }
      else if (rsi > 70) { signal = 'bearish'; confidence += 20; reasons.push(`RSI ${rsi} — overbought (potential pullback)`); }
      else               { reasons.push(`RSI ${rsi} — neutral zone`); }
    }

    if (sma7 && sma25) {
      if (sma7 > sma25)      { if (signal !== 'bearish')  signal = 'bullish'; confidence += 15; reasons.push('SMA7 above SMA25 — upward trend'); }
      else if (sma7 < sma25) { if (signal !== 'bullish') signal = 'bearish'; confidence += 15; reasons.push('SMA7 below SMA25 — downward trend'); }
    }

    if (sma7) {
      if (currentPrice > sma7 * 1.02)      reasons.push('Price 2%+ above 7-day average — momentum up');
      else if (currentPrice < sma7 * 0.98) reasons.push('Price 2%+ below 7-day average — momentum down');
    }

    return {
      signal,
      confidence:  Math.min(confidence, 95),
      rsi,
      sma7:  sma7  ? parseFloat(sma7.toFixed(2))  : null,
      sma25: sma25 ? parseFloat(sma25.toFixed(2)) : null,
      reasons,
      disclaimer: 'Educational only. Not financial advice.',
    };
  } catch (err) {
    return { signal: 'neutral', confidence: 50, reasons: ['Unable to fetch data'], disclaimer: 'Educational only.' };
  }
};
