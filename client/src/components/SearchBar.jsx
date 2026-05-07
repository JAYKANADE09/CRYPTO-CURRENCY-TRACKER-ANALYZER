import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchCoinsAPI } from '../api/cryptoApi';
import './SearchBar.css';

export default function SearchBar() {
  const [query, setQuery]     = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen]       = useState(false);
  const navigate = useNavigate();
  const wrapRef  = useRef(null);
  const debounce = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounce.current);
    if (val.trim().length < 2) { setResults([]); setOpen(false); return; }
    debounce.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchCoinsAPI(val);
        setResults(res.data);
        setOpen(true);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 400);
  };

  const handleSelect = (coinId) => {
    setQuery('');
    setResults([]);
    setOpen(false);
    navigate(`/coin/${coinId}`);
  };

  return (
    <div className="search-wrap" ref={wrapRef}>
      <div className="search-input-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search coins… (e.g. Bitcoin, ETH)"
          value={query}
          onChange={handleChange}
          onFocus={() => results.length > 0 && setOpen(true)}
        />
        {loading && <span className="search-spinner" />}
      </div>

      {open && results.length > 0 && (
        <div className="search-dropdown">
          {results.map((c) => (
            <button key={c.id} className="search-result-item" onClick={() => handleSelect(c.id)}>
              <img src={c.thumb} alt={c.name} className="result-img" />
              <span className="result-name">{c.name}</span>
              <span className="result-symbol">{c.symbol}</span>
              {c.market_cap_rank && <span className="result-rank">#{c.market_cap_rank}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
