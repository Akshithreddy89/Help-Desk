import React, { useMemo } from 'react';
import { MenuItem, Select } from '@mui/material';
import { AssessmentOutlined as AssessmentOutlinedIcon } from '@mui/icons-material';
import DashboardCard from '../../../../components/DashboardCard';
import DualLineTrendChart from '../../../../components/charts/DualLineTrendChart';
import type { DashboardRange } from '../../../admin/services/adminDashboard.service';
import type { AgentTrendPoint } from '../../services/agentDashboard.service';

interface AgentTicketTrendsCardProps {
  points: AgentTrendPoint[];
  range: DashboardRange;
  onRangeChange: (range: DashboardRange) => void;
  loading?: boolean;
}

const RANGE_OPTIONS: { value: DashboardRange; label: string }[] = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
];

const AgentTicketTrendsCard: React.FC<AgentTicketTrendsCardProps> = React.memo(
  ({ points, range, onRangeChange, loading = false }) => {
    const chartPoints = useMemo(
      () =>
        points.map((pt) => ({
          date: pt.date,
          label: pt.label,
          primaryValue: pt.assigned,
          secondaryValue: pt.resolved,
        })),
      [points],
    );

    const rangeSelect = (
      <Select
        size="small"
        variant="standard"
        disableUnderline
        value={range}
        onChange={(e) => onRangeChange(e.target.value as DashboardRange)}
        sx={{
          fontSize: '0.8rem',
          fontWeight: 600,
          color: '#334155',
        }}
      >
        {RANGE_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    );

    return (
      <DashboardCard
        title="Ticket Trends (Your Tickets)"
        icon={<AssessmentOutlinedIcon fontSize="small" />}
        action={rangeSelect}
      >
        <DualLineTrendChart
          points={chartPoints}
          primaryLabel="Assigned"
          secondaryLabel="Resolved"
          loading={loading}
          height={155}
          emptyMessage="No ticket trend data available."
        />
      </DashboardCard>
    );
  },
);

AgentTicketTrendsCard.displayName = 'AgentTicketTrendsCard';

export default AgentTicketTrendsCard;
