import React from 'react';
import { Box, Paper, Skeleton, Typography } from '@mui/material';
import { ArrowForward as ArrowForwardIcon } from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';

export interface KpiStatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  loading?: boolean;
  onClick?: () => void;
  variant?: 'horizontal' | 'stacked';
  labelPosition?: 'top' | 'bottom';
  showArrow?: boolean;
  cardBg?: string;
  cardBorderColor?: string;
  iconBg?: string;
  iconColor?: string;
  trendText?: string;
  trendSublabel?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  inlineTrendText?: string;
  inlineTrendDirection?: 'up' | 'down' | 'neutral';
}

const getTrendColor = (direction: 'up' | 'down' | 'neutral'): string => {
  if (direction === 'up') return '#16a34a';
  if (direction === 'down') return '#dc2626';
  return '#64748b';
};

/**
 * Reusable KPI metric card supporting both Customer ('horizontal') and Admin ('stacked') layouts.
 */
const KpiStatCard: React.FC<KpiStatCardProps> = React.memo(
  ({
    label,
    value,
    icon,
    loading = false,
    onClick,
    variant = 'horizontal',
    labelPosition = 'bottom',
    showArrow = false,
    cardBg = '#ffffff',
    cardBorderColor = '#e2e8f0',
    iconBg,
    iconColor,
    trendText,
    trendSublabel,
    trendDirection = 'neutral',
    inlineTrendText,
    inlineTrendDirection = 'neutral',
  }) => {
    const theme = useTheme();
    const primary = theme.palette.primary.main;
    const resolvedIconBg = iconBg ?? alpha(primary, 0.08);
    const resolvedIconColor = iconColor ?? primary;

    return (
      <Paper
        elevation={0}
        onClick={onClick}
        sx={{
          p: 2.25,
          borderRadius: 3,
          border: `1px solid ${cardBorderColor}`,
          bgcolor: cardBg,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          minWidth: 0,
          cursor: onClick ? 'pointer' : 'default',
          transition: 'border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
          ...(onClick && {
            '&:hover': {
              borderColor: alpha(primary, 0.4),
              transform: 'translateY(-1px)',
              boxShadow: `0 4px 12px ${alpha(primary, 0.08)}`,
            },
          }),
        }}
      >
        <Box
          sx={{
            width: variant === 'stacked' ? 46 : 44,
            height: variant === 'stacked' ? 46 : 44,
            borderRadius: '50%',
            bgcolor: resolvedIconBg,
            color: resolvedIconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          {variant === 'stacked' ? (
            <>
              {labelPosition === 'top' && (
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    color: '#334155',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    mb: 0.25,
                  }}
                >
                  {label}
                </Typography>
              )}

              {loading ? (
                <Skeleton width={64} height={36} />
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap' }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 800,
                      color: '#0f172a',
                      lineHeight: 1.15,
                      fontSize: '1.5rem',
                    }}
                  >
                    {typeof value === 'number' ? value.toLocaleString() : value}
                  </Typography>
                  {inlineTrendText && (
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.76rem',
                        color: getTrendColor(inlineTrendDirection),
                      }}
                    >
                      {inlineTrendDirection === 'up'
                        ? '↑ '
                        : inlineTrendDirection === 'down'
                          ? '↓ '
                          : ''}
                      {inlineTrendText}
                    </Typography>
                  )}
                </Box>
              )}

              {labelPosition === 'bottom' && (
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    color: '#475569',
                    fontWeight: 600,
                    fontSize: '0.78rem',
                    mt: 0.35,
                  }}
                >
                  {label}
                </Typography>
              )}

              {(trendText || trendSublabel) && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    mt: 0.5,
                    flexWrap: 'wrap',
                  }}
                >
                  {loading ? (
                    <Skeleton width={90} height={16} />
                  ) : (
                    <>
                      {trendText && (
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            color: getTrendColor(trendDirection),
                          }}
                        >
                          {trendDirection === 'up' ? '↑ ' : trendDirection === 'down' ? '↓ ' : ''}
                          {trendText}
                        </Typography>
                      )}
                      {trendSublabel && (
                        <Typography
                          variant="caption"
                          sx={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500 }}
                        >
                          {trendSublabel}
                        </Typography>
                      )}
                    </>
                  )}
                </Box>
              )}
            </>
          ) : (
            <>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  color: '#64748b',
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  lineHeight: 1.3,
                  mb: 0.25,
                }}
              >
                {label}
              </Typography>
              {loading ? (
                <Skeleton width={42} height={32} />
              ) : (
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    color: '#0f172a',
                    lineHeight: 1.2,
                  }}
                >
                  {value}
                </Typography>
              )}
            </>
          )}
        </Box>

        {showArrow && (
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              bgcolor: alpha(resolvedIconColor, 0.12),
              color: resolvedIconColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: 'flex-end',
              flexShrink: 0,
            }}
          >
            <ArrowForwardIcon sx={{ fontSize: 14 }} />
          </Box>
        )}
      </Paper>
    );
  },
);

KpiStatCard.displayName = 'KpiStatCard';

export default KpiStatCard;
