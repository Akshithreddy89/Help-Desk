import React, { useMemo, useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

export interface DualLinePoint {
  date: string;
  label: string;
  primaryValue: number;
  secondaryValue: number;
}

interface DualLineTrendChartProps {
  points: DualLinePoint[];
  primaryLabel: string;
  secondaryLabel: string;
  primaryColor?: string;
  secondaryColor?: string;
  loading?: boolean;
  height?: number;
  emptyMessage?: string;
}

const CHART_WIDTH = 720;
const PAD_LEFT = 36;
const PAD_RIGHT = 16;
const PAD_TOP = 10;
const PAD_BOTTOM = 22;

interface PointXY {
  x: number;
  y: number;
}

const buildSmoothPath = (pts: PointXY[]): string => {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

  let path = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cpX = (p0.x + p1.x) / 2;
    path += ` C ${cpX.toFixed(1)} ${p0.y.toFixed(1)}, ${cpX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return path;
};

const computeYMax = (points: DualLinePoint[]): number => {
  const maxVal = points.reduce(
    (max, pt) => Math.max(max, pt.primaryValue, pt.secondaryValue),
    0,
  );
  if (maxVal <= 4) return 4;
  if (maxVal <= 8) return 8;
  const rawStep = Math.ceil(maxVal / 4);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const niceStep = Math.ceil(rawStep / magnitude) * magnitude;
  return niceStep * 4;
};

/**
 * Reusable pure-SVG smooth dual-curve trend chart with interactive hover tooltips.
 */
const DualLineTrendChart: React.FC<DualLineTrendChartProps> = React.memo(
  ({
    points,
    primaryLabel,
    secondaryLabel,
    primaryColor = '#2563eb',
    secondaryColor = '#10b981',
    loading = false,
    height = 160,
    emptyMessage = 'No trend data available.',
  }) => {
    const theme = useTheme();
    const themePrimary = theme.palette.primary.main;
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const chartHeight = height;
    const plotWidth = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
    const plotHeight = chartHeight - PAD_TOP - PAD_BOTTOM;

    const { yMax, yTicks, primaryCoords, secondaryCoords, xTickIndices } = useMemo(() => {
      const resolvedYMax = computeYMax(points);
      const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
        Math.round(resolvedYMax * ratio),
      );

      const count = points.length;
      const toX = (idx: number) =>
        count <= 1
          ? PAD_LEFT + plotWidth / 2
          : PAD_LEFT + (idx / (count - 1)) * plotWidth;
      const toY = (val: number) =>
        PAD_TOP + plotHeight - (val / resolvedYMax) * plotHeight;

      const primaryPts = points.map((pt, i) => ({ x: toX(i), y: toY(pt.primaryValue) }));
      const secondaryPts = points.map((pt, i) => ({
        x: toX(i),
        y: toY(pt.secondaryValue),
      }));

      const labelIndices: number[] = [];
      if (count > 0) {
        const desiredLabels = Math.min(7, count);
        for (let i = 0; i < desiredLabels; i += 1) {
          const idx =
            desiredLabels === 1
              ? 0
              : Math.round((i / (desiredLabels - 1)) * (count - 1));
          if (!labelIndices.includes(idx)) labelIndices.push(idx);
        }
      }

      return {
        yMax: resolvedYMax,
        yTicks: ticks,
        primaryCoords: primaryPts,
        secondaryCoords: secondaryPts,
        xTickIndices: labelIndices,
      };
    }, [points, plotWidth, plotHeight]);

    const primaryPath = useMemo(() => buildSmoothPath(primaryCoords), [primaryCoords]);
    const secondaryPath = useMemo(() => buildSmoothPath(secondaryCoords), [secondaryCoords]);
    const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;
    const hoveredX = hoveredIndex !== null ? primaryCoords[hoveredIndex]?.x : null;

    return (
      <>
        {/* Legend */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2.5, mb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: primaryColor,
              }}
            />
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>
              {primaryLabel}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: secondaryColor,
              }}
            />
            <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>
              {secondaryLabel}
            </Typography>
          </Box>
        </Box>

        {loading ? (
          <Skeleton variant="rounded" height={chartHeight} sx={{ borderRadius: 2 }} />
        ) : points.length === 0 ? (
          <Box
            sx={{
              height: chartHeight,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b',
            }}
          >
            <Typography variant="body2">{emptyMessage}</Typography>
          </Box>
        ) : (
          <Box sx={{ position: 'relative', width: '100%' }}>
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${chartHeight}`}
              style={{
                width: '100%',
                height: 'auto',
                maxHeight: chartHeight + 5,
                display: 'block',
                overflow: 'visible',
              }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Horizontal Gridlines & Y Labels */}
              {yTicks.map((tick) => {
                const y = PAD_TOP + plotHeight - (tick / yMax) * plotHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={PAD_LEFT}
                      x2={CHART_WIDTH - PAD_RIGHT}
                      y1={y}
                      y2={y}
                      stroke="#f1f5f9"
                      strokeWidth={1}
                    />
                    <text
                      x={PAD_LEFT - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill="#94a3b8"
                      fontSize="11"
                      fontWeight="500"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Hover Guide */}
              {hoveredX !== null && (
                <line
                  x1={hoveredX}
                  x2={hoveredX}
                  y1={PAD_TOP}
                  y2={PAD_TOP + plotHeight}
                  stroke={alpha(themePrimary, 0.28)}
                  strokeWidth={1}
                  strokeDasharray="4 3"
                />
              )}

              {/* Smooth Curves */}
              <path
                d={primaryPath}
                fill="none"
                stroke={primaryColor}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
              <path
                d={secondaryPath}
                fill="none"
                stroke={secondaryColor}
                strokeWidth={2.5}
                strokeLinecap="round"
              />

              {/* Data Points & Hit Areas */}
              {points.map((pt, idx) => {
                const pCoord = primaryCoords[idx];
                const sCoord = secondaryCoords[idx];
                const showDot = points.length <= 16 || idx % 2 === 0 || idx === hoveredIndex;
                return (
                  <g key={pt.date}>
                    {showDot && (
                      <>
                        <circle
                          cx={pCoord.x}
                          cy={pCoord.y}
                          r={idx === hoveredIndex ? 4.5 : 3}
                          fill={primaryColor}
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                        <circle
                          cx={sCoord.x}
                          cy={sCoord.y}
                          r={idx === hoveredIndex ? 4.5 : 3}
                          fill={secondaryColor}
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                      </>
                    )}
                    <rect
                      x={pCoord.x - plotWidth / Math.max(points.length * 2, 2)}
                      y={PAD_TOP}
                      width={plotWidth / Math.max(points.length, 1)}
                      height={plotHeight}
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredIndex(idx)}
                    />
                  </g>
                );
              })}

              {/* X-Axis Labels */}
              {xTickIndices.map((idx) => (
                <text
                  key={points[idx].date}
                  x={primaryCoords[idx].x}
                  y={chartHeight - 5}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontWeight="500"
                >
                  {points[idx].label}
                </text>
              ))}
            </svg>

            {/* Hover Tooltip */}
            {hoveredPoint && hoveredX !== null && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 6,
                  left: `${Math.min(Math.max((hoveredX / CHART_WIDTH) * 100, 12), 78)}%`,
                  transform: 'translateX(-50%)',
                  bgcolor: '#0f172a',
                  color: '#ffffff',
                  px: 1.5,
                  py: 0.85,
                  borderRadius: 1.5,
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.2)',
                  pointerEvents: 'none',
                  zIndex: 2,
                  whiteSpace: 'nowrap',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.25 }}>
                  {hoveredPoint.label}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', color: '#93c5fd' }}>
                  {primaryLabel}: {hoveredPoint.primaryValue}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', color: '#6ee7b7' }}>
                  {secondaryLabel}: {hoveredPoint.secondaryValue}
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </>
    );
  },
);

DualLineTrendChart.displayName = 'DualLineTrendChart';

export default DualLineTrendChart;
