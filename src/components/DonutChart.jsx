import React, { useState } from 'react';
import { formatPercent } from '../utils/pollStats';

/**
 * Pure SVG interactive donut chart for poll results.
 * Displays each option's proportional share of total votes cast.
 */
export default function DonutChart({ options, rawTotal }) {
  const [hoveredId, setHoveredId] = useState(null);

  const size = 220;
  const strokeWidth = 30;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const activeOption = hoveredId
    ? options.find((opt) => opt.id === hoveredId)
    : null;

  let cumulativeOffset = 0;

  return (
    <div className="donut-layout">
      <div className="donut-svg-wrap">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Poll results donut chart"
        >
          {/* Base track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="var(--surface-muted)"
            strokeWidth={strokeWidth}
          />

          {rawTotal > 0 &&
            options.map((opt) => {
              const share = opt.votes / rawTotal;
              const dashLength = share * circumference;
              const strokeDashoffset = -cumulativeOffset;
              cumulativeOffset += dashLength;

              if (dashLength <= 0) return null;
              const isHovered = hoveredId === opt.id;
              const isDimmed = hoveredId && !isHovered;

              return (
                <circle
                  key={opt.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={opt.color}
                  strokeWidth={isHovered ? strokeWidth + 6 : strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                  strokeDashoffset={strokeDashoffset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{
                    transition:
                      'stroke-dasharray 550ms cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 550ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 150ms ease, opacity 150ms ease',
                    opacity: isDimmed ? 0.4 : 1,
                    cursor: 'pointer',
                  }}
                  onMouseEnter={() => setHoveredId(opt.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />
              );
            })}
        </svg>

        <div className="donut-center">
          <div className="donut-center-value tabular">
            {activeOption
              ? formatPercent(rawTotal > 0 ? (activeOption.votes / rawTotal) * 100 : 0)
              : rawTotal.toLocaleString()}
          </div>
          <div className="donut-center-label">
            {activeOption ? activeOption.label : rawTotal === 1 ? 'Total vote' : 'Total votes'}
          </div>
        </div>
      </div>

      <div className="donut-legend">
        {options.map((opt) => {
          const slicePct = rawTotal > 0 ? (opt.votes / rawTotal) * 100 : 0;
          const isHovered = hoveredId === opt.id;
          return (
            <div
              key={opt.id}
              className={`legend-item ${isHovered ? 'active' : ''}`}
              onMouseEnter={() => setHoveredId(opt.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div className="legend-left">
                <span className="color-dot" style={{ background: opt.color }} />
                <span className="legend-label" title={opt.label}>
                  {opt.label}
                </span>
              </div>
              <div className="legend-right tabular">
                <span className="result-votes">{opt.votes.toLocaleString()}</span>
                <span className="result-percent">{formatPercent(slicePct)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
