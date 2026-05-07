import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import './FearGreedGauge.css';

const getColor = (v) => {
  if (v <= 25) return '#f85149';
  if (v <= 45) return '#e07c24';
  if (v <= 55) return '#e3c040';
  if (v <= 75) return '#3fb950';
  return '#1e8a3e';
};

const getLabel = (v) => {
  if (v <= 25) return 'Extreme Fear';
  if (v <= 45) return 'Fear';
  if (v <= 55) return 'Neutral';
  if (v <= 75) return 'Greed';
  return 'Extreme Greed';
};

export default function FearGreedGauge() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/crypto/feargreed')
      .then((r) => setData(r.data))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="fg-card card"><div className="loading-spinner" style={{ margin: '20px auto' }} /></div>;
  if (!data.length) return null;

  const today = data[0];
  const value = parseInt(today.value);
  const color = getColor(value);

  // Needle angle: 0% = -90deg (left), 100% = +90deg (right)
  const angle = (value / 100) * 180 - 90;
  const rad = (angle * Math.PI) / 180;
  const nx  = 100 + 70 * Math.cos(rad);
  const ny  = 100 + 70 * Math.sin(rad);

  return (
    <div className="fg-card card">
      <h3 className="fg-title">Fear &amp; Greed Index</h3>
      <div className="fg-body">
        <div className="fg-gauge-wrap">
          <svg viewBox="0 0 200 115" width="200" height="115">
            {/* Zone fills */}
            {[
              { color: '#f85149', s: 180, e: 216 },
              { color: '#e07c24', s: 216, e: 252 },
              { color: '#e3c040', s: 252, e: 288 },
              { color: '#3fb950', s: 288, e: 324 },
              { color: '#1e8a3e', s: 324, e: 360 },
            ].map((z, i) => {
              const sr = (z.s * Math.PI) / 180, er = (z.e * Math.PI) / 180;
              return (
                <path key={i}
                  d={`M100,100 L${100+85*Math.cos(sr)},${100+85*Math.sin(sr)} A85,85 0 0,1 ${100+85*Math.cos(er)},${100+85*Math.sin(er)} Z`}
                  fill={z.color} opacity="0.18"
                />
              );
            })}
            {/* Track */}
            <path d="M15,100 A85,85 0 0,1 185,100" fill="none" stroke="#30363d" strokeWidth="10" strokeLinecap="round" />
            {/* Filled arc */}
            <path d={`M15,100 A85,85 0 0,1 ${nx},${ny}`} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
            {/* Needle dot */}
            <circle cx={nx} cy={ny} r="6" fill={color} />
            <circle cx="100" cy="100" r="4" fill="#8b949e" />
            {/* Value */}
            <text x="100" y="84" textAnchor="middle" fontSize="26" fontWeight="700" fill={color}>{value}</text>
            <text x="100" y="100" textAnchor="middle" fontSize="11" fill="#8b949e">{getLabel(value)}</text>
          </svg>
        </div>

        {/* 7-day history bars */}
        <div className="fg-history">
          <p className="fg-history-label">7-day history</p>
          <div className="fg-bars">
            {[...data].reverse().map((d, i) => {
              const v = parseInt(d.value);
              return (
                <div key={i} className="fg-bar-wrap" title={`${d.value_classification} (${v})`}>
                  <div className="fg-bar" style={{ height: `${v}%`, background: getColor(v) }} />
                  <span className="fg-bar-label">{v}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
