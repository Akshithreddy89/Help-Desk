import React, { useMemo } from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { AssessmentOutlined as AssessmentOutlinedIcon } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import DashboardCard from '../../../../components/DashboardCard';
import DualLineTrendChart from '../../../../components/charts/DualLineTrendChart';
import type {
  DashboardRange,
  TicketTrendPoint,
} from '../../services/adminDashboard.service';

interface TicketTrendsCardProps {
  points: TicketTrendPoint[];
  range: DashboardRange;
  onRangeChange: (range: DashboardRange) => void;
  loading?: boolean;
}

const TicketTrendsCard: React.FC<TicketTrendsCardProps> = React.memo(
  ({ points, range, onRangeChange, loading = false }) => {
    const theme = useTheme();
    const primary = theme.palette.primary.main;

    const chartPoints = useMemo(
      () =>
        points.map((pt) => ({
          date: pt.date,
          label: pt.label,
          primaryValue: pt.created,
          secondaryValue: pt.resolved,
        })),
      [points],
    );

    const rangeToggle = (
      <ToggleButtonGroup
        exclusive
        size="small"
        value={range}
        onChange={(_, nextRange: DashboardRange | null) => {
          if (nextRange) onRangeChange(nextRange);
        }}
        sx={{
          bgcolor: '#f1f5f9',
          p: 0.35,
          borderRadius: 2,
          '& .MuiToggleButton-root': {
            border: 'none',
            borderRadius: 1.5,
            px: 1.4,
            py: 0.35,
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#64748b',
            textTransform: 'none',
            '&.Mui-selected': {
              bgcolor: primary,
              color: theme.palette.primary.contrastText,
              '&:hover': { bgcolor: primary },
            },
          },
        }}
      >
        <ToggleButton value="7d">7D</ToggleButton>
        <ToggleButton value="30d">30D</ToggleButton>
        <ToggleButton value="90d">90D</ToggleButton>
      </ToggleButtonGroup>
    );

    return (
      <DashboardCard
        title="Ticket Trends"
        icon={<AssessmentOutlinedIcon fontSize="small" />}
        action={rangeToggle}
      >
        <DualLineTrendChart
          points={chartPoints}
          primaryLabel="Created"
          secondaryLabel="Resolved"
          loading={loading}
          height={160}
          emptyMessage="No ticket trend data available."
        />
      </DashboardCard>
    );
  },
);

TicketTrendsCard.displayName = 'TicketTrendsCard';

export default TicketTrendsCard;
