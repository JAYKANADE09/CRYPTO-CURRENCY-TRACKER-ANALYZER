export const exportToCSV = (holdings, summary, currency, fxRate) => {
  const rate = currency === 'INR' ? fxRate : 1;
  const sym  = currency === 'INR' ? '₹' : '$';

  const headers = [
    'Coin','Symbol','Quantity','Buy Price','Current Price',
    'Invested','Current Value','P&L','Return %','24h Change %',
  ];

  const rows = holdings.map((h) => [
    h.name,
    h.symbol,
    h.quantity,
    `${sym}${(h.buyPrice       * rate).toFixed(2)}`,
    `${sym}${(h.currentPriceUSD * rate).toFixed(2)}`,
    `${sym}${(h.investedUSD    * rate).toFixed(2)}`,
    `${sym}${(h.currentValueUSD * rate).toFixed(2)}`,
    `${h.pnlUSD >= 0 ? '+' : ''}${sym}${(h.pnlUSD * rate).toFixed(2)}`,
    `${h.pnlPercent >= 0 ? '+' : ''}${h.pnlPercent.toFixed(2)}%`,
    `${h.change24h  >= 0 ? '+' : ''}${h.change24h.toFixed(2)}%`,
  ]);

  if (summary) {
    rows.push([]);
    rows.push(['--- SUMMARY ---','','','','','','','','','']);
    rows.push(['Total Invested', `${sym}${(summary.totalInvested * rate).toFixed(2)}`,'','','','','','','','']);
    rows.push(['Current Value',  `${sym}${(summary.currentValue  * rate).toFixed(2)}`,'','','','','','','','']);
    rows.push(['Total P&L',      `${summary.totalPnL >= 0 ? '+' : ''}${sym}${(summary.totalPnL * rate).toFixed(2)}`,'','','','','','','','']);
    rows.push(['Return %',       `${summary.totalPnLPercent.toFixed(2)}%`,'','','','','','','','']);
  }

  const csv  = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `crypto-portfolio-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
