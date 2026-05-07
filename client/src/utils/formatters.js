export const formatPrice = (usd, currency = 'USD', fxRate = 83.5) => {
  if (currency === 'INR') {
    const inr = usd * fxRate;
    return '₹' + (inr >= 1000
      ? inr.toLocaleString('en-IN', { maximumFractionDigits: 0 })
      : inr.toLocaleString('en-IN', { maximumFractionDigits: 4 }));
  }
  return '$' + (usd >= 1
    ? usd.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : usd.toLocaleString('en-US', { maximumFractionDigits: 6 }));
};

export const formatLargeNum = (n, currency = 'USD', fxRate = 83.5) => {
  const val = currency === 'INR' ? n * fxRate : n;
  const prefix = currency === 'INR' ? '₹' : '$';
  if (!val) return 'N/A';
  if (val >= 1e12) return prefix + (val / 1e12).toFixed(2) + 'T';
  if (val >= 1e9)  return prefix + (val / 1e9).toFixed(2)  + 'B';
  if (val >= 1e6)  return prefix + (val / 1e6).toFixed(2)  + 'M';
  return prefix + val.toLocaleString();
};

export const formatPct = (v) => {
  if (v === null || v === undefined) return 'N/A';
  const n = parseFloat(v);
  return (n >= 0 ? '+' : '') + n.toFixed(2) + '%';
};

export const pctClass = (v) => (parseFloat(v) >= 0 ? 'positive' : 'negative');
