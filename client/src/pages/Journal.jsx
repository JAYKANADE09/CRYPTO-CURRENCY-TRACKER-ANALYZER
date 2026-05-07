import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axiosInstance';
import { searchCoinsAPI } from '../api/cryptoApi';
import { formatPrice } from '../utils/formatters';
import toast from 'react-hot-toast';
import './Journal.css';

const EMPTY = { coinId:'', symbol:'', name:'', image:'', type:'BUY', quantity:'', price:'', reason:'', outcome:'pending', notes:'' };

export default function Journal() {
  const { currency, fxRate } = useSelector((s) => s.crypto);
  const [trades, setTrades]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(EMPTY);
  const [coinSearch, setCoinSearch]   = useState('');
  const [coinResults, setCoinResults] = useState([]);

  const load = () => {
    setLoading(true);
    api.get('/journal').then((r) => setTrades(r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []);

  useEffect(() => {
    if (coinSearch.length < 2) { setCoinResults([]); return; }
    const t = setTimeout(() =>
      searchCoinsAPI(coinSearch).then((r) => setCoinResults(r.data)).catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [coinSearch]);

  const selectCoin = (c) => {
    setForm({ ...form, coinId: c.id, symbol: c.symbol, name: c.name, image: c.thumb || '' });
    setCoinSearch(c.name); setCoinResults([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.coinId || !form.quantity || !form.price) { toast.error('Fill all required fields'); return; }
    try {
      await api.post('/journal', { ...form, quantity: parseFloat(form.quantity), price: parseFloat(form.price) });
      toast.success('Trade logged!');
      setForm(EMPTY); setCoinSearch(''); setShowForm(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving trade'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete trade log for ${name}?`)) return;
    await api.delete(`/journal/${id}`);
    toast.success('Trade deleted'); load();
  };

  const fp      = (v) => formatPrice(v, currency, fxRate);
  const wins    = trades.filter((t) => t.outcome === 'win').length;
  const losses  = trades.filter((t) => t.outcome === 'loss').length;
  const winRate = trades.length ? Math.round((wins / trades.length) * 100) : 0;

  return (
    <div className="page-wrapper">
      <div className="journal-header">
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Trade Journal</h1>
          <p className="muted" style={{ fontSize: 14 }}>Log every trade. Learn from your decisions.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((p) => !p)}>
          {showForm ? '✕ Cancel' : '+ Log Trade'}
        </button>
      </div>

      {/* Stats */}
      <div className="journal-stats">
        {[
          { label: 'Total Trades', value: trades.length,  cls: '' },
          { label: 'Wins',         value: wins,            cls: 'positive' },
          { label: 'Losses',       value: losses,          cls: 'negative' },
          { label: 'Win Rate',     value: winRate + '%',   cls: winRate >= 50 ? 'positive' : 'negative' },
        ].map((s) => (
          <div key={s.label} className="summary-card">
            <span className="summary-label">{s.label}</span>
            <span className={`summary-value ${s.cls}`}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Log New Trade</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Coin search */}
            <div className="form-group" style={{ position: 'relative' }}>
              <label>Coin *</label>
              <input type="text" placeholder="Search coin..."
                value={coinSearch}
                onChange={(e) => { setCoinSearch(e.target.value); setForm({ ...form, coinId: '', symbol: '', name: '' }); }} />
              {coinResults.length > 0 && (
                <div className="coin-dropdown">
                  {coinResults.slice(0, 6).map((c) => (
                    <button type="button" key={c.id} className="coin-option" onClick={() => selectCoin(c)}>
                      <img src={c.thumb} alt="" style={{ width: 20, height: 20, borderRadius: '50%' }} />
                      {c.name} <span className="muted" style={{ fontSize: 12 }}>{c.symbol?.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
              {form.coinId && <span style={{ fontSize: 12, color: 'var(--green)', marginTop: 4, display: 'block' }}>✓ {form.name}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label>Type *</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input type="number" step="any" min="0" placeholder="0.5"
                  value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Price (USD) *</label>
                <input type="number" step="any" min="0" placeholder="45000"
                  value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label>Reason for trade</label>
              <input type="text" placeholder="e.g. RSI oversold, breakout above resistance..."
                value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label>Outcome</label>
                <select value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })}>
                  <option value="pending">⏳ Pending</option>
                  <option value="win">✓ Win</option>
                  <option value="loss">✗ Loss</option>
                </select>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input type="text" placeholder="Optional notes..."
                  value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Log Trade
            </button>
          </form>
        </div>
      )}

      {/* Trades Table */}
      {loading ? (
        <div className="loading-spinner" />
      ) : trades.length === 0 ? (
        <div className="empty-state">
          <h3>No trades logged yet</h3>
          <p>Click "+ Log Trade" to start your journal.</p>
        </div>
      ) : (
        <div className="journal-table-wrap">
          <table className="journal-table">
            <thead>
              <tr>
                {['Date','Coin','Type','Qty','Price','Total','Reason','Outcome',''].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr key={t._id}>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                    {new Date(t.date).toLocaleDateString('en-IN')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {t.image && <img src={t.image} alt="" style={{ width: 22, height: 22, borderRadius: '50%' }} />}
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.symbol?.toUpperCase()}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`type-badge ${t.type === 'BUY' ? 'buy' : 'sell'}`}>{t.type}</span>
                  </td>
                  <td>{t.quantity}</td>
                  <td>{fp(t.price)}</td>
                  <td style={{ fontWeight: 500 }}>{fp(t.totalValue)}</td>
                  <td style={{ color: 'var(--text-secondary)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.reason || '—'}
                  </td>
                  <td>
                    <span className={`outcome-badge ${t.outcome}`}>
                      {t.outcome === 'win' ? '✓ Win' : t.outcome === 'loss' ? '✗ Loss' : '⏳ Pending'}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-danger" style={{ padding: '3px 8px', fontSize: 11 }}
                      onClick={() => handleDelete(t._id, t.name)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
