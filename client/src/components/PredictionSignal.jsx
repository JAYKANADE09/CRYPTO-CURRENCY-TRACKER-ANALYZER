import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import './PredictionSignal.css';

const ICONS  = { bullish: '▲', bearish: '▼', neutral: '◆' };
const COLORS = { bullish: 'positive', bearish: 'negative', neutral: 'muted' };

export default function PredictionSignal({ coinId }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!coinId) return;
    setLoading(true);
    api.get(`/crypto/signal/${coinId}`)
      .then((r) => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [coinId]);

  if (loading) return <div className="signal-card card"><div className="loading-spinner" style={{ margin: '20px auto' }} /></div>;
  if (!data)   return null;

  return (
    <div className="signal-card card">
      <h3 className="signal-title">
        AI Signal
        <span className="signal-badge">Beta</span>
      </h3>

      <div className={`signal-main ${COLORS[data.signal]}`}>
        <span className="signal-icon">{ICONS[data.signal]}</span>
        <span className="signal-label">{data.signal.toUpperCase()}</span>
        <span className="signal-confidence">({data.confidence}% confidence)</span>
      </div>

      <div className="signal-indicators">
        {data.rsi   !== null && <div className="indicator"><span>RSI (14)</span><strong>{data.rsi}</strong></div>}
        {data.sma7  !== null && <div className="indicator"><span>SMA 7</span><strong>${data.sma7?.toLocaleString()}</strong></div>}
        {data.sma25 !== null && <div className="indicator"><span>SMA 25</span><strong>${data.sma25?.toLocaleString()}</strong></div>}
      </div>

      <ul className="signal-reasons">
        {data.reasons.map((r, i) => <li key={i}>{r}</li>)}
      </ul>

      <p className="signal-disclaimer">⚠️ {data.disclaimer}</p>
    </div>
  );
}
