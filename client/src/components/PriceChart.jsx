import { useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { useSelector } from 'react-redux';
import api from '../api/axiosInstance';
import './PriceChart.css';

const RANGES = [
  { label: '1D',  days: 1  },
  { label: '7D',  days: 7  },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
];

const CustomTooltip = ({ active, payload, label, currency, fxRate }) => {
  if (!active || !payload?.length) return null;
  const usd     = payload[0]?.value;
  const display = currency === 'INR'
    ? '₹' + (usd * fxRate).toLocaleString('en-IN', { maximumFractionDigits: 2 })
    : '$' + usd.toLocaleString('en-US', { maximumFractionDigits: 6 });
  return (
    <div className="chart-tooltip">
      <p className="tooltip-date">{label}</p>
      <p className="tooltip-price">{display}</p>
    </div>
  );
};

export default function PriceChart({ coinId, coinName }) {
  const [data,    setData]    = useState([]);
  const [range,   setRange]   = useState(7);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const { currency, fxRate }  = useSelector((s) => s.crypto);

  useEffect(() => {
    if (!coinId) return;
    setLoading(true);
    setError('');
    setData([]);

    api.get(`/crypto/history/${coinId}?days=${range}&currency=usd`)
      .then((res) => {
        const result = res.data;
        // Validate we got actual array data
        if (!Array.isArray(result) || result.length === 0) {
          setError('No chart data returned from API.');
          setData([]);
        } else {
          setData(result);
        }
      })
      .catch((err) => {
        const status = err.response?.status;
        const msg    = err.response?.data?.message || err.message;
        console.error(`[PriceChart] Error ${status}:`, msg);
        if (status === 401) {
          setError('Session expired. Please refresh the page and log in again.');
        } else if (status === 429) {
          setError('Too many requests to CoinGecko. Please wait 60 seconds and try again.');
        } else if (status === 404) {
          setError('Chart data not available for this coin.');
        } else {
          setError(`Failed to load chart: ${msg}`);
        }
        setData([]);
      })
      .finally(() => setLoading(false));
  }, [coinId, range]);

  const isPositive  = data.length >= 2
    ? data[data.length - 1]?.price >= data[0]?.price
    : true;
  const strokeColor = isPositive ? '#3fb950' : '#f85149';

  return (
    <div className="price-chart-card card">
      <div className="chart-header">
        <h3 className="chart-title">{coinName} Price Chart</h3>
        <div className="range-buttons">
          {RANGES.map((r) => (
            <button
              key={r.days}
              className={`range-btn ${range === r.days ? 'active' : ''}`}
              onClick={() => setRange(r.days)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="chart-loading">
          <div className="loading-spinner" style={{ margin: '40px auto' }} />
          <p className="chart-loading-text">Loading chart data...</p>
        </div>
      ) : error ? (
        <div className="chart-error">
          <p className="chart-error-icon">📉</p>
          <p className="chart-error-msg">{error}</p>
          <button
            className="btn btn-secondary"
            style={{ marginTop: 12, fontSize: 13 }}
            onClick={() => {
              setError('');
              setRange(range); // trigger re-fetch
              // force re-render by toggling range
              const cur = range;
              setRange(cur === 7 ? 8 : 7);
              setTimeout(() => setRange(cur), 50);
            }}
          >
            🔄 Retry
          </button>
        </div>
      ) : data.length === 0 ? (
        <div className="chart-error">
          <p className="chart-error-msg">No chart data available for this range.</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad_${coinId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={strokeColor} stopOpacity={0.2} />
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0}   />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: '#6e7681', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#6e7681', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={80}
              tickFormatter={(v) =>
                currency === 'INR'
                  ? '₹' + (v * fxRate).toLocaleString('en-IN', { maximumFractionDigits: 0 })
                  : '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 })
              }
              domain={['auto', 'auto']}
            />
            <Tooltip
              content={<CustomTooltip currency={currency} fxRate={fxRate} />}
              cursor={{ stroke: strokeColor, strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={strokeColor}
              strokeWidth={2}
              fill={`url(#grad_${coinId})`}
              dot={false}
              activeDot={{ r: 5, fill: strokeColor, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
