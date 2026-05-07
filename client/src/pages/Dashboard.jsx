import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadMarkets } from '../store/cryptoSlice';
import { useSocket } from '../hooks/useSocket';
import CryptoCard from '../components/CryptoCard';
import SearchBar from '../components/SearchBar';
import LiveBadge from '../components/LiveBadge';
import FearGreedGauge from '../components/FearGreedGauge';
import NewsFeed from '../components/NewsFeed';
import CryptoCalculator from '../components/CryptoCalculator';
import './Dashboard.css';

const SORT_OPTIONS = [
  { value: 'market_cap_desc', label: 'Market Cap ↓' },
  { value: 'price_desc',      label: 'Price ↓' },
  { value: 'change_desc',     label: '24h Change ↓' },
  { value: 'change_asc',      label: '24h Change ↑' },
];

export default function Dashboard() {
  const dispatch = useDispatch();
  const { coins, loading, error, updatedAt, currency, stale } = useSelector((s) => s.crypto);
  const { user } = useSelector((s) => s.auth);

  const [sort,   setSort]   = useState('market_cap_desc');
  const [filter, setFilter] = useState('all');
  const [retrying, setRetrying] = useState(false);

  useSocket();

  const fetchData = () => {
    dispatch(loadMarkets({ currency: currency.toLowerCase(), limit: 20 }));
  };

  useEffect(() => { fetchData(); }, [dispatch, currency]);

  const handleRetry = async () => {
    setRetrying(true);
    await dispatch(loadMarkets({ currency: currency.toLowerCase(), limit: 20 }));
    setRetrying(false);
  };

  const sortedCoins = [...coins]
    .filter((c) => {
      if (filter === 'gainers') return (c.price_change_percentage_24h || 0) > 0;
      if (filter === 'losers')  return (c.price_change_percentage_24h || 0) < 0;
      return true;
    })
    .sort((a, b) => {
      if (sort === 'price_desc')  return b.current_price - a.current_price;
      if (sort === 'change_desc') return (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0);
      if (sort === 'change_asc')  return (a.price_change_percentage_24h || 0) - (b.price_change_percentage_24h || 0);
      return (a.market_cap_rank || 999) - (b.market_cap_rank || 999);
    });

  const gainers   = coins.filter((c) => (c.price_change_percentage_24h || 0) > 0).length;
  const losers    = coins.filter((c) => (c.price_change_percentage_24h || 0) < 0).length;
  const avgChange = coins.length
    ? (coins.reduce((s, c) => s + (c.price_change_percentage_24h || 0), 0) / coins.length).toFixed(2)
    : 0;

  return (
    <div className="page-wrapper">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Market Overview</h1>
          <p className="dashboard-sub">
            Welcome back, <strong>{user?.name}</strong>. Prices in <strong>{currency}</strong>.
          </p>
        </div>
        {coins.length > 0 && <LiveBadge updatedAt={updatedAt} stale={stale} />}
      </div>

      {/* API Error Banner */}
      {error && (
        <div className="api-error-banner">
          <div className="api-error-content">
            <span>⚠️ {error}</span>
            <button className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: 13 }}
              onClick={handleRetry} disabled={retrying}>
              {retrying ? 'Retrying...' : '🔄 Retry'}
            </button>
          </div>
          <p className="api-error-hint">
            💡 <strong>Fix:</strong> Get a free API key at{' '}
            <a href="https://www.coingecko.com/api" target="_blank" rel="noreferrer">coingecko.com/api</a>
            {' '}→ add it as <code>COINGECKO_API_KEY</code> in <code>server/.env</code>
          </p>
        </div>
      )}

      {/* Summary */}
      {coins.length > 0 && (
        <div className="summary-row">
          <div className="summary-card">
            <span className="summary-label">Total Coins</span>
            <span className="summary-value">{coins.length}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Gainers 📈</span>
            <span className="summary-value positive">{gainers}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Losers 📉</span>
            <span className="summary-value negative">{losers}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Avg 24h Change</span>
            <span className={`summary-value ${parseFloat(avgChange) >= 0 ? 'positive' : 'negative'}`}>
              {avgChange > 0 ? '+' : ''}{avgChange}%
            </span>
          </div>
        </div>
      )}

      <div className="dashboard-layout">
        <div className="dashboard-main">
          <div className="dashboard-controls">
            <SearchBar />
            <div className="controls-right">
              <div className="filter-tabs">
                {['all', 'gainers', 'losers'].map((f) => (
                  <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
              <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {loading && coins.length === 0 ? (
            <div className="loading-state">
              <div className="loading-spinner" />
              <p style={{ color: 'var(--text-secondary)', marginTop: 12, fontSize: 14 }}>
                Fetching live prices from CoinGecko...
              </p>
            </div>
          ) : sortedCoins.length === 0 && !error ? (
            <div className="empty-state"><h3>No coins found</h3><p>Try changing the filter.</p></div>
          ) : (
            <div className="coins-grid">
              {sortedCoins.map((coin) => <CryptoCard key={coin.id} coin={coin} />)}
            </div>
          )}
        </div>

        <div className="dashboard-sidebar">
          <FearGreedGauge />
          <CryptoCalculator />
          <NewsFeed />
        </div>
      </div>
    </div>
  );
}
