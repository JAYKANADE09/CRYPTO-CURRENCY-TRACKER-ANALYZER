import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axiosInstance';
import './CryptoCalculator.css';

const POPULAR = [
  { id: 'bitcoin',      label: 'BTC' },
  { id: 'ethereum',     label: 'ETH' },
  { id: 'solana',       label: 'SOL' },
  { id: 'binancecoin',  label: 'BNB' },
];

export default function CryptoCalculator() {
  const { fxRate } = useSelector((s) => s.crypto);
  const [fromAmount, setFromAmount] = useState('1');
  const [fromCoin,   setFromCoin]   = useState('bitcoin');
  const [toCurrency, setToCurrency] = useState('USD');
  const [price, setPrice]           = useState(null);
  const [loading, setLoading]       = useState(false);

  useEffect(() => {
    if (!fromCoin) return;
    setLoading(true);
    api.get(`/crypto/prices?ids=${fromCoin}`)
      .then((r) => setPrice(r.data[fromCoin]?.usd || null))
      .catch(() => setPrice(null))
      .finally(() => setLoading(false));
  }, [fromCoin]);

  const convertedValue = () => {
    if (!price || !fromAmount || isNaN(parseFloat(fromAmount))) return '—';
    const usd = parseFloat(fromAmount) * price;
    if (toCurrency === 'INR')
      return '₹' + (usd * fxRate).toLocaleString('en-IN', { maximumFractionDigits: 2 });
    return '$' + usd.toLocaleString('en-US', { maximumFractionDigits: 2 });
  };

  return (
    <div className="calc-card card">
      <h3 className="calc-title">Crypto Calculator</h3>

      <div className="calc-quick-coins">
        {POPULAR.map((c) => (
          <button key={c.id} className={`calc-coin-btn ${fromCoin === c.id ? 'active' : ''}`}
            onClick={() => setFromCoin(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="calc-row">
        <div className="form-group" style={{ flex: 1 }}>
          <label>Amount</label>
          <input type="number" min="0" step="any" value={fromAmount}
            onChange={(e) => setFromAmount(e.target.value)} placeholder="1" />
        </div>
        <div className="calc-arrow">→</div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>Currency</label>
          <select value={toCurrency} onChange={(e) => setToCurrency(e.target.value)}>
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>
      </div>

      <div className="calc-result">{loading ? '...' : convertedValue()}</div>

      {price && (
        <p className="calc-rate muted">
          1 {fromCoin.toUpperCase()} = ${price.toLocaleString()} ={' '}
          ₹{(price * fxRate).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
        </p>
      )}
    </div>
  );
}
