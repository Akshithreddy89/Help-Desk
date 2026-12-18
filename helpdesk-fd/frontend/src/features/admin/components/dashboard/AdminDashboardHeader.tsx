import React from 'react';
import { Box, MenuItem, Select, Typography } from '@mui/material';
import {
  CalendarTodayOutlined as CalendarIcon,
  GridViewRounded as GridViewRoundedIcon,
} from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import type { DashboardRange } from '../../services/adminDashboard.service';

interface AdminDashboardHeaderProps {
  range: DashboardRange;
  onRangeChange: (range: DashboardRange) => void;
}

const RANGE_OPTIONS: { value: DashboardRange; label: string }[] = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
];

const AdminDashboardHeader: React.FC<AdminDashboardHeaderProps> = React.memo(
  ({ range, onRangeChange }) => {
    const theme = useTheme();
    const primary = theme.palette.primary.main;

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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2.25,
              bgcolor: alpha(primary, 0.1),
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <GridViewRoundedIcon />
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: '#0f172a',
                lineHeight: 1.2,
                fontSize: { xs: '1.35rem', md: '1.5rem' },
              }}
            >
              Admin Dashboard
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748b', mt: 0.25 }}>
              Overview of your helpdesk system
            </Typography>
          </Box>
        </Box>

        <Select
          size="small"
          value={range}
          onChange={(e) => onRangeChange(e.target.value as DashboardRange)}
          renderValue={(selected) => {
            const found = RANGE_OPTIONS.find((opt) => opt.value === selected);
            return (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarIcon sx={{ fontSize: 16, color: '#64748b' }} />
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                  {found?.label ?? 'Last 30 Days'}
                </Typography>
              </Box>
            );
          }}
          sx={{
            bgcolor: '#ffffff',
            borderRadius: 2,
            minWidth: 164,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#e2e8f0',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#cbd5e1',
            },
          }}
        >
          {RANGE_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </Box>
    );
  },
);

AdminDashboardHeader.displayName = 'AdminDashboardHeader';

export default AdminDashboardHeader;
