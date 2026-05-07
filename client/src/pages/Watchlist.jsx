import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchWatchlist, addToWatchlist, removeFromWatchlist } from '../store/watchlistSlice';
import { fetchPricesBulk } from '../api/cryptoApi';
import { searchCoinsAPI } from '../api/cryptoApi';
import { formatPrice, formatPct, pctClass } from '../utils/formatters';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import './Watchlist.css';

export default function Watchlist() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { coins, loading } = useSelector((s) => s.watchlist);
  const { currency, fxRate } = useSelector((s) => s.crypto);

  const [livePrices, setLivePrices] = useState({});
  const [coinSearch, setCoinSearch] = useState('');
  const [coinResults, setCoinResults] = useState([]);
  const [showSearch, setShowSearch]  = useState(false);
  const [alertForm, setAlertForm]    = useState({ coinId: null, type: 'above', targetPrice: '' });
  const [showAlertFor, setShowAlertFor] = useState(null);

  useEffect(() => { dispatch(fetchWatchlist()); }, [dispatch]);

  // Fetch live prices for watched coins
  useEffect(() => {
    if (!coins.length) return;
    const ids = coins.map((c) => c.coinId);
    fetchPricesBulk(ids)
      .then((res) => setLivePrices(res.data))
      .catch(() => {});
  }, [coins]);

  // Coin search debounce
  useEffect(() => {
    if (coinSearch.length < 2) { setCoinResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await searchCoinsAPI(coinSearch);
        setCoinResults(res.data);
      } catch { setCoinResults([]); }
    }, 400);
    return () => clearTimeout(t);
  }, [coinSearch]);

  const handleAdd = async (c) => {
    const res = await dispatch(addToWatchlist({ coinId: c.id, symbol: c.symbol, name: c.name, image: c.thumb }));
    if (addToWatchlist.fulfilled.match(res)) {
      toast.success(`${c.name} added to watchlist`);
      setCoinSearch('');
      setCoinResults([]);
      setShowSearch(false);
    } else {
      toast.error(res.payload || 'Already in watchlist');
    }
  };

  const handleRemove = async (coinId, name) => {
    await dispatch(removeFromWatchlist(coinId));
    toast.success(`${name} removed`);
  };

  const handleAddAlert = async (coinId) => {
    if (!alertForm.targetPrice) { toast.error('Enter a target price'); return; }
    try {
      await api.post(`/watchlist/${coinId}/alert`, {
        type: alertForm.type,
        targetPrice: parseFloat(alertForm.targetPrice),
      });
      toast.success('Price alert set!');
      setShowAlertFor(null);
      setAlertForm({ coinId: null, type: 'above', targetPrice: '' });
      dispatch(fetchWatchlist());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to set alert');
    }
  };

  const fp = (usd) => formatPrice(usd, currency, fxRate);

  return (
    <div className="page-wrapper">
      <div className="watchlist-header">
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Watchlist</h1>
          <p className="muted" style={{ fontSize: 14 }}>Monitor your favourite coins and set price alerts</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowSearch((p) => !p)}>
          {showSearch ? '✕ Cancel' : '+ Add Coin'}
        </button>
      </div>

      {/* Coin Search Add */}
      {showSearch && (
        <div className="card" style={{ marginBottom: 24, position: 'relative' }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Search and add a coin</h3>
          <input
            type="text"
            placeholder="Type coin name... e.g. Solana"
            value={coinSearch}
            onChange={(e) => setCoinSearch(e.target.value)}
            style={{ maxWidth: 400 }}
          />
          {coinResults.length > 0 && (
            <div className="wl-coin-dropdown">
              {coinResults.map((c) => (
                <button key={c.id} className="wl-coin-option" onClick={() => handleAdd(c)}>
                  <img src={c.thumb} alt={c.name} />
                  <span>{c.name}</span>
                  <span className="muted" style={{ fontSize: 12 }}>{c.symbol?.toUpperCase()}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--accent)' }}>Add +</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Watchlist Table */}
      {loading && coins.length === 0 ? (
        <div className="loading-spinner" />
      ) : coins.length === 0 ? (
        <div className="empty-state">
          <h3>Your watchlist is empty</h3>
          <p>Add coins to track their live prices and set alerts.</p>
        </div>
      ) : (
        <div className="wl-table-wrap">
          <table className="wl-table">
            <thead>
              <tr>
                <th>Coin</th>
                <th>Price (USD)</th>
                <th>Price (INR)</th>
                <th>24h Change</th>
                <th>Alerts</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coins.map((coin) => {
                const lp = livePrices[coin.coinId];
                return (
                  <>
                    <tr key={coin.coinId}>
                      <td>
                        <div className="coin-cell" style={{ cursor: 'pointer' }} onClick={() => navigate(`/coin/${coin.coinId}`)}>
                          {coin.image && <img src={coin.image} alt={coin.name} className="coin-img-sm" style={{ width: 28, height: 28, borderRadius: '50%' }} />}
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{coin.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{coin.symbol}</div>
                          </div>
                        </div>
                      </td>
                      <td>{lp ? fp(lp.usd) : '—'}</td>
                      <td>{lp ? '₹' + (lp.inr || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '—'}</td>
                      <td className={lp ? pctClass(lp.usd_24h_change) : ''}>
                        {lp ? formatPct(lp.usd_24h_change) : '—'}
                      </td>
                      <td>
                        {coin.alerts?.length > 0
                          ? <span className="alert-count">{coin.alerts.length} alert{coin.alerts.length > 1 ? 's' : ''}</span>
                          : <span className="muted" style={{ fontSize: 12 }}>None</span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '4px 10px', fontSize: 12 }}
                            onClick={() => setShowAlertFor(showAlertFor === coin.coinId ? null : coin.coinId)}
                          >
                            🔔 Alert
                          </button>
                          <button
                            className="btn btn-danger"
                            style={{ padding: '4px 10px', fontSize: 12 }}
                            onClick={() => handleRemove(coin.coinId, coin.name)}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                    {/* Alert Form Row */}
                    {showAlertFor === coin.coinId && (
                      <tr key={coin.coinId + '-alert'} className="alert-row">
                        <td colSpan={6}>
                          <div className="alert-form">
                            <span style={{ fontSize: 13, fontWeight: 500 }}>Set price alert for {coin.name}:</span>
                            <select
                              value={alertForm.type}
                              onChange={(e) => setAlertForm({ ...alertForm, type: e.target.value })}
                              style={{ width: 100 }}
                            >
                              <option value="above">Price above</option>
                              <option value="below">Price below</option>
                            </select>
                            <input
                              type="number"
                              step="any"
                              placeholder="Target USD price"
                              value={alertForm.targetPrice}
                              onChange={(e) => setAlertForm({ ...alertForm, targetPrice: e.target.value })}
                              style={{ width: 160 }}
                            />
                            <button className="btn btn-primary" style={{ padding: '6px 14px' }} onClick={() => handleAddAlert(coin.coinId)}>
                              Set Alert
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
