import React from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import {
  AccessTimeFilled as ClockIcon,
  Bolt as BoltIcon,
  CheckCircle as CheckCircleIcon,
  EmojiEventsOutlined as TrophyIcon,
} from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import DashboardCard from '../../../../components/DashboardCard';
import type { AgentPerformanceMetrics } from '../../services/agentDashboard.service';

interface AgentPerformanceRingCardProps {
  performance: AgentPerformanceMetrics;
  loading?: boolean;
}

const RING_SIZE = 116;
const RADIUS = 46;
const STROKE_WIDTH = 10;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const formatHours = (hours: number | null): string => {
  if (hours === null || Number.isNaN(hours)) return '—';
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `${mins} mins`;
  }
  if (hours >= 24) {
    return `${(hours / 24).toFixed(1)} days`;
  }
  return `${hours.toFixed(1)} hrs`;
};

const AgentPerformanceRingCard: React.FC<AgentPerformanceRingCardProps> = React.memo(
  ({ performance, loading = false }) => {
    const theme = useTheme();
    const primary = theme.palette.primary.main;

    const clampedRate = Math.min(100, Math.max(0, performance.resolutionRate));
    const dashOffset = CIRCUMFERENCE * (1 - clampedRate / 100);

    return (
      <DashboardCard
        title="Your Performance"
        icon={<TrophyIcon fontSize="small" />}
      >
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, py: 1 }}>
            <Skeleton variant="circular" width={RING_SIZE} height={RING_SIZE} />
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Skeleton height={28} />
              <Skeleton height={28} />
              <Skeleton height={28} />
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2.5,
              height: '100%',
              py: 0.5,
            }}
          >
            {/* Circular Progress Ring */}
            <Box sx={{ position: 'relative', width: RING_SIZE, height: RING_SIZE, flexShrink: 0 }}>
              <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} width={RING_SIZE} height={RING_SIZE}>
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={alpha(primary, 0.14)}
                  strokeWidth={STROKE_WIDTH}
                />
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={primary}
                  strokeWidth={STROKE_WIDTH}
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                  style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                />
              </svg>

              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.1 }}
                >
                  {clampedRate}%
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.66rem', lineHeight: 1.2 }}
                >
                  Resolution
                  <br />
                  Rate
                </Typography>
              </Box>
            </Box>

            {/* Right Metrics Stack */}
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.35, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <CheckCircleIcon sx={{ fontSize: 18, color: '#10b981', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" sx={{ color: '#64748b', display: 'block', lineHeight: 1.1 }}>
                    Resolved
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                    {performance.resolvedTotal}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <ClockIcon sx={{ fontSize: 18, color: '#2563eb', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" sx={{ color: '#64748b', display: 'block', lineHeight: 1.1 }}>
                    Avg Response
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                    {formatHours(performance.avgResponseHours)}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <BoltIcon sx={{ fontSize: 18, color: '#f59e0b', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" sx={{ color: '#64748b', display: 'block', lineHeight: 1.1 }}>
                    Avg Resolution
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                    {formatHours(performance.avgResolutionHours)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </DashboardCard>
    );
  },
);

AgentPerformanceRingCard.displayName = 'AgentPerformanceRingCard';

export default AgentPerformanceRingCard;
