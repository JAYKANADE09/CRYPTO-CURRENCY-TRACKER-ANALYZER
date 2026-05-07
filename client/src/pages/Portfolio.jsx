import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPortfolio, addHolding, removeHolding } from '../store/portfolioSlice';
import { searchCoinsAPI } from '../api/cryptoApi';
import { formatPrice, formatPct, pctClass } from '../utils/formatters';
import { exportToCSV } from '../utils/exportCSV';
import toast from 'react-hot-toast';
import './Portfolio.css';

const EMPTY_FORM = { coinId: '', symbol: '', name: '', image: '', quantity: '', buyPrice: '' };

export default function Portfolio() {
  const dispatch = useDispatch();
  const { holdings, summary, loading } = useSelector((s) => s.portfolio);
  const { currency, fxRate }           = useSelector((s) => s.crypto);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [coinSearch, setCoinSearch]   = useState('');
  const [coinResults, setCoinResults] = useState([]);
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => { dispatch(fetchPortfolio()); }, [dispatch]);

  useEffect(() => {
    if (coinSearch.length < 2) { setCoinResults([]); return; }
    const t = setTimeout(async () => {
      try { const res = await searchCoinsAPI(coinSearch); setCoinResults(res.data); }
      catch { setCoinResults([]); }
    }, 400);
    return () => clearTimeout(t);
  }, [coinSearch]);

  const selectCoin = (c) => {
    setForm({ ...form, coinId: c.id, symbol: c.symbol, name: c.name, image: c.thumb });
    setCoinSearch(c.name); setCoinResults([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.coinId || !form.quantity || !form.buyPrice) { toast.error('Please fill all fields and select a coin.'); return; }
    setSubmitting(true);
    const res = await dispatch(addHolding({ ...form, quantity: parseFloat(form.quantity), buyPrice: parseFloat(form.buyPrice) }));
    setSubmitting(false);
    if (addHolding.fulfilled.match(res)) {
      toast.success(`${form.name} added to portfolio!`);
      setForm(EMPTY_FORM); setCoinSearch(''); setShowForm(false);
      dispatch(fetchPortfolio());
    } else { toast.error(res.payload || 'Failed to add holding.'); }
  };

  const handleRemove = async (holdingId, name) => {
    if (!window.confirm(`Remove ${name} from portfolio?`)) return;
    const res = await dispatch(removeHolding(holdingId));
    if (removeHolding.fulfilled.match(res)) { toast.success(`${name} removed.`); dispatch(fetchPortfolio()); }
  };

  const fp = (usd) => formatPrice(usd, currency, fxRate);

  return (
    <div className="page-wrapper">
      <div className="portfolio-header">
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>My Portfolio</h1>
          <p className="muted" style={{ fontSize: 14 }}>Track your crypto holdings and profit/loss</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {holdings.length > 0 && (
            <button className="btn btn-secondary" onClick={() => exportToCSV(holdings, summary, currency, fxRate)}>
              ⬇ Export CSV
            </button>
          )}
          <button className="btn btn-primary" onClick={() => setShowForm((p) => !p)}>
            {showForm ? '✕ Cancel' : '+ Add Holding'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card add-holding-form">
          <h3 className="form-title">Add New Holding</h3>
          <form onSubmit={handleSubmit} className="holding-form">
            <div className="form-group coin-search-group" style={{ position: 'relative' }}>
              <label>Search Coin *</label>
              <input type="text" placeholder="e.g. Bitcoin, Ethereum..."
                value={coinSearch}
                onChange={(e) => { setCoinSearch(e.target.value); setForm({ ...form, coinId: '', symbol: '', name: '' }); }} />
              {coinResults.length > 0 && (
                <div className="coin-dropdown">
                  {coinResults.map((c) => (
                    <button key={c.id} type="button" className="coin-option" onClick={() => selectCoin(c)}>
                      <img src={c.thumb} alt={c.name} />
                      <span>{c.name}</span>
                      <span className="muted" style={{ fontSize: 12 }}>{c.symbol?.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
              {form.coinId && <span className="coin-selected">✓ {form.name} ({form.symbol?.toUpperCase()})</span>}
            </div>
            <div className="form-row-2">
              <div className="form-group">
                <label>Quantity *</label>
                <input type="number" step="any" min="0" placeholder="e.g. 0.5"
                  value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Buy Price (USD) *</label>
                <input type="number" step="any" min="0" placeholder="e.g. 45000"
                  value={form.buyPrice} onChange={(e) => setForm({ ...form, buyPrice: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
              {submitting ? 'Adding...' : 'Add to Portfolio'}
            </button>
          </form>
        </div>
      )}

      {summary && (
        <div className="portfolio-summary">
          {[
            { label: 'Total Invested', value: fp(summary.totalInvested), cls: '' },
            { label: 'Current Value',  value: fp(summary.currentValue),  cls: '' },
            { label: 'Total P&L',      value: (summary.totalPnL >= 0 ? '+' : '') + fp(summary.totalPnL), cls: pctClass(summary.totalPnL) },
            { label: 'Return',         value: formatPct(summary.totalPnLPercent), cls: pctClass(summary.totalPnLPercent) },
          ].map((s) => (
            <div key={s.label} className="summary-card">
              <span className="summary-label">{s.label}</span>
              <span className={`summary-value ${s.cls}`}>{s.value}</span>
            </div>
          ))}
        </div>
      )}

      {loading && holdings.length === 0 ? (
        <div className="loading-spinner" />
      ) : holdings.length === 0 ? (
        <div className="empty-state">
          <h3>No holdings yet</h3>
          <p>Click "+ Add Holding" to start tracking your investments.</p>
        </div>
      ) : (
        <div className="holdings-table-wrap">
          <table className="holdings-table">
            <thead>
              <tr>{['Coin','Qty','Buy Price','Current Price','Invested','Current Value','P&L','Return','24h',''].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {holdings.map((h) => (
                <tr key={h._id}>
                  <td>
                    <div className="coin-cell">
                      {h.image && <img src={h.image} alt={h.name} className="coin-img-sm" />}
                      <div><div className="coin-name-sm">{h.name}</div><div className="coin-sym-sm">{h.symbol}</div></div>
                    </div>
                  </td>
                  <td>{h.quantity}</td>
                  <td>{fp(h.buyPrice)}</td>
                  <td>{fp(h.currentPriceUSD)}</td>
                  <td>{fp(h.investedUSD)}</td>
                  <td>{fp(h.currentValueUSD)}</td>
                  <td className={pctClass(h.pnlUSD)}>{h.pnlUSD >= 0 ? '+' : ''}{fp(h.pnlUSD)}</td>
                  <td className={pctClass(h.pnlPercent)}>{formatPct(h.pnlPercent)}</td>
                  <td className={pctClass(h.change24h)}>{formatPct(h.change24h)}</td>
                  <td>
                    <button className="btn btn-danger" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => handleRemove(h._id, h.name)}>Remove</button>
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
