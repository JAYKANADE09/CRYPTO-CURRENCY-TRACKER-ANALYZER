import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import './NewsFeed.css';

export default function NewsFeed({ coinId }) {
  const [news, setNews]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/crypto/news${coinId ? `?coin=${coinId}` : ''}`)
      .then((r) => setNews(r.data))
      .catch(() => setNews([]))
      .finally(() => setLoading(false));
  }, [coinId]);

  const sentimentBadge = (s) => {
    if (s === 'positive') return <span className="badge green">↑</span>;
    if (s === 'negative') return <span className="badge red">↓</span>;
    return null;
  };

  return (
    <div className="news-card card">
      <h3 className="news-title-bar">
        {coinId ? 'Coin News' : 'Crypto News'}
        <span className="muted" style={{ fontSize: 11, fontWeight: 400 }}> via CryptoPanic</span>
      </h3>
      {loading ? (
        <div className="loading-spinner" style={{ margin: '16px auto' }} />
      ) : news.length === 0 ? (
        <p className="muted" style={{ fontSize: 13 }}>No news right now.</p>
      ) : (
        <div className="news-list">
          {news.map((n) => (
            <a key={n.id} href={n.url} target="_blank" rel="noreferrer" className="news-item">
              <div className="news-meta">
                <span className="news-source">{n.source}</span>
                <span className="news-time">{new Date(n.publishedAt).toLocaleDateString('en-IN')}</span>
                {sentimentBadge(n.sentiment)}
              </div>
              <p className="news-headline">{n.title}</p>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
