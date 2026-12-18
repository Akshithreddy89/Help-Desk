import React, { useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Menu,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import {
  CalendarTodayOutlined as CalendarIcon,
  KeyboardArrowDown as ArrowDownIcon,
} from '@mui/icons-material';

interface AgentDashboardHeaderProps {
  firstName: string;
  selectedDate: string;
  onDateChange: (dateStr: string) => void;
}

const getTodayString = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getTomorrowString = (): string => {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDateChipLabel = (dateStr: string): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const formatted = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return dateStr === getTodayString() ? `Today, ${formatted}` : formatted;
};

const AgentDashboardHeader: React.FC<AgentDashboardHeaderProps> = React.memo(
  ({ firstName, selectedDate, onDateChange }) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const handleClose = () => setAnchorEl(null);

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: '#0f172a',
              lineHeight: 1.2,
              fontSize: { xs: '1.35rem', md: '1.55rem' },
            }}
          >
            Welcome back, {firstName}! 👋
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b', mt: 0.35 }}>
            Here&apos;s an overview of your assigned tickets and schedule.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          color="inherit"
          onClick={(e) => setAnchorEl(e.currentTarget)}
          startIcon={<CalendarIcon sx={{ fontSize: 16, color: '#64748b' }} />}
          endIcon={<ArrowDownIcon sx={{ fontSize: 18, color: '#64748b' }} />}
          sx={{
            bgcolor: '#ffffff',
            borderColor: '#e2e8f0',
            borderRadius: 2,
            px: 1.75,
            py: 0.85,
            textTransform: 'none',
            fontWeight: 600,
            color: '#334155',
            '&:hover': {
              bgcolor: '#f8fafc',
              borderColor: '#cbd5e1',
            },
          }}
        >
          {formatDateChipLabel(selectedDate)}
        </Button>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          slotProps={{ paper: { sx: { borderRadius: 2.5, minWidth: 220, mt: 0.5 } } }}
        >
          <MenuItem
            onClick={() => {
              onDateChange(getTodayString());
              handleClose();
            }}
          >
            Today
          </MenuItem>
          <MenuItem
            onClick={() => {
              onDateChange(getTomorrowString());
              handleClose();
            }}
          >
            Tomorrow
          </MenuItem>
          <Divider />
          <Box sx={{ px: 2, py: 1 }}>
            <Typography
              variant="caption"
              sx={{ color: '#64748b', fontWeight: 600, display: 'block', mb: 0.75 }}
            >
              Jump to date
            </Typography>
            <TextField
              type="date"
              size="small"
              fullWidth
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) {
                  onDateChange(e.target.value);
                  handleClose();
                }
              }}
            />
          </Box>
        </Menu>
      </Box>
    );
  },
);

AgentDashboardHeader.displayName = 'AgentDashboardHeader';

export default AgentDashboardHeader;
