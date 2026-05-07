import { useState } from 'react';
import { useSelector } from 'react-redux';
import { searchCoinsAPI, fetchCoinDetail } from '../api/cryptoApi';
import { formatPrice, formatLargeNum, formatPct, pctClass } from '../utils/formatters';
import './Compare.css';

export default function Compare() {
  const { currency, fxRate } = useSelector((s) => s.crypto);
  const [slots,    setSlots]   = useState([null, null, null]);
  const [searches, setSearches] = useState(['', '', '']);
  const [results,  setResults]  = useState([[], [], []]);

  const handleSearch = async (idx, val) => {
    const s = [...searches]; s[idx] = val; setSearches(s);
    if (val.length < 2) { const r = [...results]; r[idx] = []; setResults(r); return; }
    try {
      const res = await searchCoinsAPI(val);
      const r = [...results]; r[idx] = res.data; setResults(r);
    } catch { /* ignore */ }
  };

  const selectCoin = async (idx, coin) => {
    try {
      const res = await fetchCoinDetail(coin.id);
      const s = [...slots]; s[idx] = res.data; setSlots(s);
      const sr = [...searches]; sr[idx] = coin.name; setSearches(sr);
      const r  = [...results];  r[idx]  = [];        setResults(r);
    } catch { /* ignore */ }
  };

  const fp  = (v) => v != null ? formatPrice(v, currency, fxRate) : 'N/A';
  const fln = (v) => v != null ? formatLargeNum(v, currency, fxRate) : 'N/A';

  const metrics = [
    { label: 'Price',          fn: (c) => fp(c.current_price_usd) },
    { label: '24h Change',     fn: (c) => <span className={pctClass(c.price_change_24h)}>{formatPct(c.price_change_24h)}</span> },
    { label: '7d Change',      fn: (c) => <span className={pctClass(c.price_change_7d)}>{formatPct(c.price_change_7d)}</span> },
    { label: '30d Change',     fn: (c) => <span className={pctClass(c.price_change_30d)}>{formatPct(c.price_change_30d)}</span> },
    { label: 'Market Cap',     fn: (c) => fln(c.market_cap_usd) },
    { label: '24h Volume',     fn: (c) => fln(c.total_volume_usd) },
    { label: 'All-Time High',  fn: (c) => fp(c.ath_usd) },
    { label: 'Circ. Supply',   fn: (c) => c.circulating_supply ? c.circulating_supply.toLocaleString() : 'N/A' },
    { label: 'Market Cap Rank',fn: (c) => `#${c.market_cap_rank}` },
  ];

  return (
    <div className="page-wrapper">
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Coin Comparator</h1>
      <p className="muted" style={{ fontSize: 14, marginBottom: 24 }}>Compare up to 3 coins side by side</p>

      <div className="compare-grid">
        {slots.map((coin, idx) => (
          <div key={idx} className="compare-col">
            {/* Search Input */}
            <div style={{ position: 'relative', marginBottom: 14 }}>
              <input
                type="text"
                placeholder={`Search coin ${idx + 1}...`}
                value={searches[idx]}
                onChange={(e) => handleSearch(idx, e.target.value)}
              />
              {results[idx].length > 0 && (
                <div className="coin-dropdown">
                  {results[idx].slice(0, 6).map((c) => (
                    <button type="button" key={c.id} className="coin-option" onClick={() => selectCoin(idx, c)}>
                      <img src={c.thumb} alt="" style={{ width: 20, height: 20, borderRadius: '50%' }} />
                      {c.name}
                      <span className="muted" style={{ fontSize: 12 }}>{c.symbol?.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {coin ? (
              <>
                <div className="compare-header">
                  <img src={coin.image} alt={coin.name} style={{ width: 40, height: 40, borderRadius: '50%' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{coin.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{coin.symbol?.toUpperCase()}</div>
                  </div>
                </div>
                <div className="compare-metrics">
                  {metrics.map((m) => (
                    <div key={m.label} className="compare-row">
                      <span className="compare-label">{m.label}</span>
                      <span className="compare-value">{m.fn(coin)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="compare-empty">Select a coin above</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
