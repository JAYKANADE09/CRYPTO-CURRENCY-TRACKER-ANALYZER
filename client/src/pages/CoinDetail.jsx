import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { addToWatchlist, removeFromWatchlist } from '../store/watchlistSlice';
import { formatPrice, formatLargeNum, formatPct, pctClass } from '../utils/formatters';
import PriceChart from '../components/PriceChart';
import PredictionSignal from '../components/PredictionSignal';
import NewsFeed from '../components/NewsFeed';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import './CoinDetail.css';

export default function CoinDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currency, fxRate }  = useSelector((s) => s.crypto);
  const { coins: watchCoins } = useSelector((s) => s.watchlist);

  const [coin,    setCoin]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const isWatched = watchCoins.some((c) => c.coinId === id);

  useEffect(() => {
    setLoading(true);
    setError('');
    // Direct API call — no auth header needed (public route)
    api.get(`/crypto/coin/${id}`)
      .then((res) => {
        setCoin(res.data);
        setLoading(false);
      })
      .catch((err) => {
        const status = err.response?.status;
        const msg    = err.response?.data?.message || err.message;
        console.error(`[CoinDetail] Error ${status}:`, msg);
        setError(status === 429
          ? 'CoinGecko rate limit hit. Please wait 60 seconds and try again.'
          : `Failed to load coin details: ${msg}`
        );
        setLoading(false);
      });
  }, [id]);

  const handleWatchToggle = async () => {
    if (!coin) return;
    if (isWatched) {
      await dispatch(removeFromWatchlist(id));
      toast.success(`${coin.name} removed from watchlist`);
    } else {
      await dispatch(addToWatchlist({
        coinId: coin.id, symbol: coin.symbol,
        name: coin.name, image: coin.image,
      }));
      toast.success(`${coin.name} added to watchlist`);
    }
  };

  const fp  = (usd) => formatPrice(usd, currency, fxRate);
  const fln = (usd) => formatLargeNum(usd, currency, fxRate);

  if (loading) return (
    <div className="page-wrapper">
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', paddingTop: 60 }}>
        <div className="loading-spinner" />
        <p style={{ color:'var(--text-secondary)', marginTop:12, fontSize:14 }}>Loading coin data...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="page-wrapper">
      <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
      <div style={{
        background:'rgba(248,81,73,0.08)', border:'1px solid rgba(248,81,73,0.3)',
        borderRadius:'var(--radius-md)', padding:20, marginTop:16
      }}>
        <p style={{ color:'var(--red)', fontWeight:600, marginBottom:8 }}>⚠️ {error}</p>
        <button className="btn btn-secondary" onClick={() => window.location.reload()}>🔄 Retry</button>
      </div>
    </div>
  );

  if (!coin) return null;

  return (
    <div className="page-wrapper">
      <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

      {/* Header */}
      <div className="coin-detail-header">
        <div className="coin-detail-identity">
          <img src={coin.image} alt={coin.name} className="coin-detail-img" />
          <div>
            <h1 className="coin-detail-name">{coin.name}</h1>
            <div className="coin-detail-meta">
              <span className="tag">{coin.symbol}</span>
              {coin.market_cap_rank && (
                <span className="rank-badge">Rank #{coin.market_cap_rank}</span>
              )}
            </div>
          </div>
        </div>

        <div className="coin-detail-price-block">
          <div className="coin-detail-price">{fp(coin.current_price_usd)}</div>
          <div className="coin-detail-price-secondary">
            {currency === 'USD'
              ? `₹${(coin.current_price_inr || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
              : `$${(coin.current_price_usd || 0).toLocaleString('en-US', { maximumFractionDigits: 4 })}`}
          </div>
          <div className={`coin-detail-change ${pctClass(coin.price_change_24h)}`}>
            {formatPct(coin.price_change_24h)} (24h)
          </div>
        </div>

        <button
          className={`btn ${isWatched ? 'btn-secondary' : 'btn-primary'}`}
          onClick={handleWatchToggle}
        >
          {isWatched ? '★ Watching' : '☆ Add to Watchlist'}
        </button>
      </div>

      {/* Change badges */}
      <div className="changes-grid">
        {[
          { label: '24h Change', value: coin.price_change_24h  },
          { label: '7d Change',  value: coin.price_change_7d   },
          { label: '30d Change', value: coin.price_change_30d  },
        ].map((item) => (
          <div key={item.label} className="change-card card">
            <span className="change-label">{item.label}</span>
            <span className={`change-value ${pctClass(item.value)}`}>
              {item.value != null ? formatPct(item.value) : 'N/A'}
            </span>
          </div>
        ))}
      </div>

      {/* Price Chart */}
      <PriceChart coinId={id} coinName={coin.name} />

      {/* AI Signal */}
      <PredictionSignal coinId={id} />

      {/* Stats */}
      <div className="stats-grid">
        <div className="card">
          <h3 className="stats-section-title">Market Data</h3>
          <div className="stats-list">
            {[
              { label: 'Market Cap',    value: fln(coin.market_cap_usd)   },
              { label: '24h Volume',    value: fln(coin.total_volume_usd) },
              { label: 'All-Time High', value: fp(coin.ath_usd)           },
              { label: 'ATH Date',      value: coin.ath_date
                  ? new Date(coin.ath_date).toLocaleDateString('en-IN') : 'N/A' },
            ].map((s) => (
              <div key={s.label} className="stat-row">
                <span className="stat-row-label">{s.label}</span>
                <span className="stat-row-value">{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="stats-section-title">Supply Info</h3>
          <div className="stats-list">
            {[
              { label: 'Circulating Supply',
                value: coin.circulating_supply
                  ? coin.circulating_supply.toLocaleString() + ' ' + coin.symbol : 'N/A' },
              { label: 'Max Supply',
                value: coin.max_supply
                  ? coin.max_supply.toLocaleString() + ' ' + coin.symbol : '∞ Unlimited' },
              { label: 'Total Supply',
                value: coin.total_supply
                  ? coin.total_supply.toLocaleString() + ' ' + coin.symbol : 'N/A' },
              { label: 'Homepage',
                value: coin.homepage
                  ? <a href={coin.homepage} target="_blank" rel="noreferrer"
                       style={{ color: 'var(--blue)' }}>Visit Website ↗</a>
                  : 'N/A' },
            ].map((s) => (
              <div key={s.label} className="stat-row">
                <span className="stat-row-label">{s.label}</span>
                <span className="stat-row-value">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Description */}
      {coin.description && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 className="stats-section-title">About {coin.name}</h3>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            {coin.description}
          </p>
        </div>
      )}

      {/* News */}
      <NewsFeed coinId={id} />
    </div>
  );
}
