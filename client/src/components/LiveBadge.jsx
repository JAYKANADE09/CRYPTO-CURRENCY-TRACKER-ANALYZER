import './LiveBadge.css';

export default function LiveBadge({ updatedAt, stale }) {
  const timeStr = updatedAt
    ? new Date(updatedAt).toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit',
      })
    : '';

  return (
    <div className={`live-badge ${stale ? 'stale' : ''}`}>
      <span className="live-dot" />
      <span className="live-text">{stale ? 'STALE' : 'LIVE'}</span>
      {timeStr && <span className="live-time">Updated {timeStr}</span>}
    </div>
  );
}
