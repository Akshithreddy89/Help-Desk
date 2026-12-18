import React from 'react';
import { Box, Paper, Typography, type SxProps, type Theme } from '@mui/material';

interface DashboardCardProps {
  title: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
  contentSx?: SxProps<Theme>;
}

/**
 * Reusable dashboard section container with consistent header, icon, and right action slot.
 */
const DashboardCard: React.FC<DashboardCardProps> = React.memo(
  ({ title, icon, action, children, sx, contentSx }) => {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 2.25,
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          ...sx,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            mb: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            {icon && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'primary.main',
                  flexShrink: 0,
                }}
              >
                {icon}
              </Box>
            )}
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                color: '#0f172a',
                fontSize: '0.98rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </Typography>
          </Box>

          {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0, ...contentSx }}>{children}</Box>
      </Paper>
    );
  },
);

DashboardCard.displayName = 'DashboardCard';

export default DashboardCard;
