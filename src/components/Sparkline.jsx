import React, { useId, useMemo, useState } from 'react';

function smoothPath(coords) {
  if (!coords.length) return '';
  if (coords.length === 1) return `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
  if (coords.length === 2) {
    return `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)} L ${coords[1][0].toFixed(1)} ${coords[1][1].toFixed(1)}`;
  }
  let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const Sparkline = React.memo(function Sparkline({
  data,
  color = '#fbbf24',
  minZero = false,
  customMax = null,
  minSpan = null,
  unit = '',
  height = 42,
  width = 180,
  className = 'w-full',
  formatTooltip = null,
}) {
  const gradId = useId().replace(/:/g, '');
  const [hovered, setHovered] = useState(null);

  const renderData = useMemo(() => {
    if (!data || data.length <= 96) return data || [];
    const step = Math.ceil(data.length / 96);
    const sampled = [];
    for (let i = 0; i < data.length; i += step) {
      sampled.push(data[i]);
    }
    if (sampled[sampled.length - 1] !== data[data.length - 1]) {
      sampled.push(data[data.length - 1]);
    }
    return sampled;
  }, [data]);

  const { linePath, areaPath, min, range, lastPoint } = useMemo(() => {
    if (!renderData.length) {
      return { linePath: '', areaPath: '', min: 0, range: 1, lastPoint: null };
    }
    let lo = minZero ? 0 : Math.min(...renderData);
    let hi = customMax !== null ? customMax : Math.max(...renderData);
    if (minSpan && hi - lo < minSpan) {
      const mid = (lo + hi) / 2;
      lo = Math.max(0, mid - minSpan / 2);
      hi = lo + minSpan;
    }
    const r = hi - lo || 1;
    const padY = 5;
    const coords = renderData.map((val, idx) => {
      const x = (idx / Math.max(1, renderData.length - 1)) * width;
      const y = height - ((val - lo) / r) * (height - padY * 2) - padY;
      return [x, Math.max(padY, Math.min(height - padY, y))];
    });
    const lp = smoothPath(coords);
    const ap = `${lp} L ${width} ${height} L 0 ${height} Z`;
    return {
      linePath: lp,
      areaPath: ap,
      min: lo,
      range: r,
      lastPoint: coords[coords.length - 1],
    };
  }, [renderData, minZero, customMax, minSpan, width, height]);

  if (!renderData.length) return null;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const idx = Math.max(0, Math.min(data.length - 1, Math.round(ratio * (data.length - 1))));
    const val = data[idx];
    const ptX = ratio * width;
    const padY = 5;
    const ptY = Math.max(padY, Math.min(height - padY, height - ((val - min) / range) * (height - padY * 2) - padY));

    let label = `${typeof val === 'number' ? (Number.isInteger(val) ? val : val.toFixed(1).replace('.', ',')) : val}${unit ? ` ${unit}` : ''}`;
    let sublabel = null;
    if (formatTooltip) {
      const res = formatTooltip(val, idx, data.length);
      if (res) {
        if (res.label !== undefined) label = res.label;
        if (res.sublabel !== undefined) sublabel = res.sublabel;
      }
    }

    setHovered({
      pctLeft: Math.max(16, Math.min(84, ratio * 100)),
      ptX,
      ptY,
      label,
      sublabel,
    });
  };

  return (
    <div
      className={`relative block min-w-0 cursor-crosshair select-none ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHovered(null)}
    >
      {hovered && (
        <div
          className="pointer-events-none absolute -top-11 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-stone-950/95 px-2.5 py-1 text-center shadow-2xl backdrop-blur-md"
          style={{ left: `${hovered.pctLeft}%` }}
        >
          <div className="font-mono text-[11px] font-bold leading-tight text-white tabular-nums">
            {hovered.label}
          </div>
          {hovered.sublabel && (
            <div className="font-mono text-[9px] leading-tight text-stone-400">
              {hovered.sublabel}
            </div>
          )}
        </div>
      )}

      <svg viewBox={`0 0 ${width} ${height}`} className="block h-full w-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`spark-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="85%" stopColor={color} stopOpacity="0.03" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#spark-${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {lastPoint && !hovered && (
          <circle
            cx={lastPoint[0]}
            cy={lastPoint[1]}
            r="2.4"
            fill={color}
            className="opacity-90"
          />
        )}

        {hovered && (
          <g className="pointer-events-none">
            <line
              x1={hovered.ptX}
              y1={0}
              x2={hovered.ptX}
              y2={height}
              stroke="rgba(255,255,255,0.28)"
              strokeDasharray="2 2"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={hovered.ptX} cy={hovered.ptY} r="5.5" fill={color} fillOpacity="0.28" />
            <circle cx={hovered.ptX} cy={hovered.ptY} r="2.6" fill="#ffffff" stroke={color} strokeWidth="1.6" />
          </g>
        )}
      </svg>
    </div>
  );
});

export default Sparkline;
