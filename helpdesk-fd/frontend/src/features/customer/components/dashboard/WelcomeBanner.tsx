import React from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

interface WelcomeBannerProps {
  firstName: string;
  onRaiseTicket: () => void;
}

/**
 * Top welcome banner with dynamic theme tint and primary CTA to raise a new ticket.
 */
const WelcomeBanner: React.FC<WelcomeBannerProps> = React.memo(({ firstName, onRaiseTicket }) => {
  const theme = useTheme();
  const primary = theme.palette.primary.main;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: 3,
        border: `1px solid ${alpha(primary, 0.14)}`,
        background: `linear-gradient(135deg, ${alpha(primary, 0.09)} 0%, ${alpha(primary, 0.04)} 55%, #ffffff 100%)`,
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            fontSize: { xs: '1.25rem', md: '1.45rem' },
            color: '#0f172a',
            lineHeight: 1.3,
          }}
        >
          Welcome back, {firstName}!
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: { xs: '1rem', md: '1.15rem' },
            color: '#334155',
            lineHeight: 1.4,
            mt: 0.25,
          }}
        >
          Need support today?
        </Typography>
      </Box>

      <Button
        variant="contained"
        color="primary"
        onClick={onRaiseTicket}
        sx={{
          borderRadius: 999,
          px: 3,
          py: 1.1,
          fontWeight: 600,
          fontSize: '0.875rem',
          textTransform: 'none',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          boxShadow: `0 4px 12px ${alpha(primary, 0.24)}`,
          '&:hover': {
            boxShadow: `0 6px 16px ${alpha(primary, 0.32)}`,
          },
        }}
      >
        Raise New Ticket
      </Button>
    </Paper>
  );
});

WelcomeBanner.displayName = 'WelcomeBanner';

export default WelcomeBanner;
