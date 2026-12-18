import React, { useMemo, useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { PieChartOutlined as PieChartOutlineIcon } from '@mui/icons-material';
import DashboardCard from '../../../../components/DashboardCard';
import type { StatusBreakdownItem } from '../../services/adminDashboard.service';

interface TicketStatusCardProps {
  total: number;
  breakdown: StatusBreakdownItem[];
  loading?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  Open: '#2563eb',
  'In Progress': '#34d399',
  Resolved: '#7c3aed',
  Closed: '#f59e0b',
};

const RADIUS = 46;
const STROKE_WIDTH = 19;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const TicketStatusCard: React.FC<TicketStatusCardProps> = React.memo(
  ({ total, breakdown, loading = false }) => {
    const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

    const segments = useMemo(() => {
      if (total <= 0) return [];
      let cumulative = 0;

      return breakdown.map((item) => {
        const fraction = item.count / total;
        const dashLength = fraction * CIRCUMFERENCE;
        const dashOffset = -cumulative * CIRCUMFERENCE;
        cumulative += fraction;

        return {
          ...item,
          color: STATUS_COLORS[item.status] || '#94a3b8',
          dashLength,
          dashOffset,
        };
      });
    }, [breakdown, total]);

    const activeSegment = hoveredStatus
      ? segments.find((seg) => seg.status === hoveredStatus)
      : null;

    return (
      <DashboardCard
        title="Ticket Status"
        icon={<PieChartOutlineIcon fontSize="small" />}
      >
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, py: 0.5 }}>
            <Skeleton variant="circular" width={132} height={132} />
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.15 }}>
              <Skeleton height={20} />
              <Skeleton height={20} />
              <Skeleton height={20} />
              <Skeleton height={20} />
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              height: '100%',
              py: 0,
            }}
          >
            {/* Donut SVG */}
            <Box sx={{ position: 'relative', width: 132, height: 132, flexShrink: 0 }}>
              <svg viewBox="0 0 132 132" width="132" height="132">
                {/* Base Ring */}
                <circle
                  cx={66}
                  cy={66}
                  r={RADIUS}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth={STROKE_WIDTH}
                />

                {segments.map((seg) => {
                  const isHovered = hoveredStatus === seg.status;
                  return (
                    <circle
                      key={seg.status}
                      cx={66}
                      cy={66}
                      r={RADIUS}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHovered ? STROKE_WIDTH + 3 : STROKE_WIDTH}
                      strokeDasharray={`${seg.dashLength} ${CIRCUMFERENCE}`}
                      strokeDashoffset={seg.dashOffset}
                      transform="rotate(-90 66 66)"
                      style={{
                        cursor: 'pointer',
                        transition: 'stroke-width 0.2s ease, opacity 0.2s ease',
                        opacity: hoveredStatus && !isHovered ? 0.5 : 1,
                      }}
                      onMouseEnter={() => setHoveredStatus(seg.status)}
                      onMouseLeave={() => setHoveredStatus(null)}
                    />
                  );
                })}
              </svg>

              {/* Center Metric */}
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.1 }}
                >
                  {(activeSegment ? activeSegment.count : total).toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
                  {activeSegment ? activeSegment.status : 'Total'}
                </Typography>
              </Box>
            </Box>

            {/* Right Legend */}
            <Box
              sx={{
                flex: 1,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.05,
              }}
            >
              {breakdown.map((item) => {
                const color = STATUS_COLORS[item.status] || '#94a3b8';
                return (
                  <Box
                    key={item.status}
                    onMouseEnter={() => setHoveredStatus(item.status)}
                    onMouseLeave={() => setHoveredStatus(null)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                      cursor: 'pointer',
                      px: 0.75,
                      py: 0.35,
                      borderRadius: 1.5,
                      bgcolor: hoveredStatus === item.status ? '#f8fafc' : 'transparent',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                      <Box
                        sx={{
                          width: 9,
                          height: 9,
                          borderRadius: '50%',
                          bgcolor: color,
                          flexShrink: 0,
                        }}
                      />
                      <Typography
                        variant="body2"
                        sx={{ color: '#334155', fontWeight: 600, fontSize: '0.84rem' }}
                      >
                        {item.status}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700, color: '#0f172a', fontSize: '0.84rem' }}
                      >
                        {item.count.toLocaleString()}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: '#64748b', minWidth: 36, textAlign: 'right' }}
                      >
                        ({item.percentage}%)
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </DashboardCard>
    );
  },
);

TicketStatusCard.displayName = 'TicketStatusCard';

export default TicketStatusCard;
