import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToWatchlist, removeFromWatchlist } from '../store/watchlistSlice';
import { Sparklines, SparklinesLine } from '../utils/Sparkline';
import toast from 'react-hot-toast';
import './CryptoCard.css';

export default function CryptoCard({ coin }) {
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const { currency, fxRate } = useSelector((s) => s.crypto);
  const { coins: watchCoins } = useSelector((s) => s.watchlist);
  const isWatched = watchCoins.some((c) => c.coinId === coin.id);

  const formatPrice = (usd) => {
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

  const formatLargeNum = (n) => {
    if (!n) return 'N/A';
    if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9)  return (n / 1e9).toFixed(2)  + 'B';
    if (n >= 1e6)  return (n / 1e6).toFixed(2)  + 'M';
    return n.toLocaleString();
  };

  const change24h = coin.price_change_percentage_24h || 0;
  const isPositive = change24h >= 0;
  const sparkData  = coin.sparkline_in_7d?.price || [];

  const handleWatchToggle = async (e) => {
    e.stopPropagation();
    if (isWatched) {
      await dispatch(removeFromWatchlist(coin.id));
      toast.success(`${coin.name} removed from watchlist`);
    } else {
      await dispatch(addToWatchlist({ coinId: coin.id, symbol: coin.symbol, name: coin.name, image: coin.image }));
      toast.success(`${coin.name} added to watchlist`);
    }
  };

  return (
    <div className="crypto-card" onClick={() => navigate(`/coin/${coin.id}`)}>
      <div className="card-header">
        <div className="coin-info">
          <img src={coin.image} alt={coin.name} className="coin-img" loading="lazy" />
          <div>
            <div className="coin-name">{coin.name}</div>
            <div className="coin-symbol">{coin.symbol?.toUpperCase()}</div>
          </div>
        </div>
        <button
          className={`watch-btn ${isWatched ? 'watched' : ''}`}
          onClick={handleWatchToggle}
          title={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {isWatched ? '★' : '☆'}
        </button>
      </div>

      <div className="card-price">
        <span className="price-value">{formatPrice(coin.current_price)}</span>
        <span className={`price-change ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '▲' : '▼'} {Math.abs(change24h).toFixed(2)}%
        </span>
      </div>

      {/* 7-day sparkline */}
      {sparkData.length > 0 && (
        <div className="sparkline-wrap">
          <Sparklines data={sparkData} width={180} height={40}>
            <SparklinesLine color={isPositive ? '#3fb950' : '#f85149'} style={{ fill: 'none', strokeWidth: 1.5 }} />
          </Sparklines>
        </div>
      )}

      <div className="card-stats">
        <div className="stat">
          <span className="stat-label">Market Cap</span>
          <span className="stat-value">
            {currency === 'INR'
              ? '₹' + formatLargeNum(coin.market_cap * fxRate)
              : '$' + formatLargeNum(coin.market_cap)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">24h Volume</span>
          <span className="stat-value">
            {currency === 'INR'
              ? '₹' + formatLargeNum(coin.total_volume * fxRate)
              : '$' + formatLargeNum(coin.total_volume)}
          </span>
        </div>
      </div>

      <div className="card-rank">#{coin.market_cap_rank}</div>
    </div>
  );
}
