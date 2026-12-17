import React from 'react';
import { Box, Paper, Skeleton, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

interface KpiStatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  loading?: boolean;
  onClick?: () => void;
}

/**
 * Reusable KPI metric card that adapts to the active MUI primary theme.
 */
const KpiStatCard: React.FC<KpiStatCardProps> = React.memo(
  ({ label, value, icon, loading = false, onClick }) => {
    const theme = useTheme();
    const primary = theme.palette.primary.main;

    return (
      <Paper
        elevation={0}
        onClick={onClick}
        sx={{
          p: 2.25,
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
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
            width: 44,
            height: 44,
            borderRadius: '50%',
            bgcolor: alpha(primary, 0.08),
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>

        <Box sx={{ minWidth: 0 }}>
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
        </Box>
      </Paper>
    );
  },
);

KpiStatCard.displayName = 'KpiStatCard';

export default KpiStatCard;
