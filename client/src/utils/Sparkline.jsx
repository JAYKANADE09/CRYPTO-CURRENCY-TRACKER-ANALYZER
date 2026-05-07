// Lightweight SVG sparkline — no extra dependency needed
export function Sparklines({ data = [], width = 180, height = 40, children }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  });
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      {children &&
        children.props
          ? <polyline points={pts.join(' ')} fill={children.props.style?.fill || 'none'} stroke={children.props.color || '#f7931a'} strokeWidth={children.props.style?.strokeWidth || 1.5} />
          : null}
    </svg>
  );
}

export function SparklinesLine({ color = '#f7931a', style = {} }) {
  // Rendered by parent Sparklines
  return null;
}
