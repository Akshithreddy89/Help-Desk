import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box } from '@mui/material';
import {
  AccessTimeOutlined as ClockIcon,
  CheckCircleOutlined as CheckCircleIcon,
  ConfirmationNumberOutlined as TicketIcon,
  PeopleOutlined as PeopleIcon,
} from '@mui/icons-material';
import AdminLayout from '../components/AdminLayout';
import KpiStatCard from '../../../components/KpiStatCard';
import AdminDashboardHeader from '../components/dashboard/AdminDashboardHeader';
import TicketTrendsCard from '../components/dashboard/TicketTrendsCard';
import TicketStatusCard from '../components/dashboard/TicketStatusCard';
import RecentTicketsCard from '../components/dashboard/RecentTicketsCard';
import AgentPerformanceCard from '../components/dashboard/AgentPerformanceCard';
import { useAdminDashboard } from '../hooks/useAdminDashboard';
import type { DashboardRange } from '../services/adminDashboard.service';

const formatDelta = (delta: number): { text: string; direction: 'up' | 'down' | 'neutral' } => {
  if (delta > 0) return { text: `+${delta}%`, direction: 'up' };
  if (delta < 0) return { text: `${delta}%`, direction: 'down' };
  return { text: '0%', direction: 'neutral' };
};

const AdminDashboard: React.FC = () => {
  const [range, setRange] = useState<DashboardRange>('30d');
  const navigate = useNavigate();

  const { data, isLoading, isPlaceholderData, error } = useAdminDashboard(range);

  const handleRangeChange = useCallback((nextRange: DashboardRange) => {
    setRange(nextRange);
  }, []);

  const handleViewTicket = useCallback(
    (id: string) => navigate(`/admin/tickets/${id}`),
    [navigate],
  );

  const handleViewAllTickets = useCallback(
    () => navigate('/admin/tickets'),
    [navigate],
  );

  const handleViewAllAgents = useCallback(
    () => navigate('/admin/agents'),
    [navigate],
  );

  const handleSelectAgent = useCallback(
    (agentId: string) => navigate(`/admin/tickets?agentId=${encodeURIComponent(agentId)}`),
    [navigate],
  );

  const showSkeleton = isLoading && !isPlaceholderData;
  const periodLabel = range === '7d' ? 'vs prev 7 days' : range === '90d' ? 'vs prev 90 days' : 'vs last 30 days';

  const totalDelta = formatDelta(data?.kpis.totalTickets.deltaPercent ?? 0);
  const resolvedDelta = formatDelta(data?.kpis.resolvedTickets.deltaPercent ?? 0);
  const openDelta = formatDelta(data?.kpis.openTickets.deltaPercent ?? 0);
  const newAgents = data?.kpis.totalAgents.newCount ?? 0;

  const errorMessage =
    error instanceof Error
      ? error.message
      : error
        ? 'Failed to load admin dashboard data.'
        : null;

  return (
    <AdminLayout>
      <Box
        sx={{
          p: { xs: 2.5, md: 3.5 },
          width: '100%',
          maxWidth: 1400,
          mx: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          boxSizing: 'border-box',
          opacity: isPlaceholderData ? 0.78 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
        {/* Header */}
        <AdminDashboardHeader range={range} onRangeChange={handleRangeChange} />

        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

        {/* Row 1: 4 Soft-Tinted KPI Cards */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 2.25,
          }}
        >
          <KpiStatCard
            variant="stacked"
            label="Total Tickets"
            value={data?.kpis.totalTickets.value ?? 0}
            icon={<TicketIcon />}
            cardBg="#f0f7ff"
            cardBorderColor="#dbeafe"
            iconBg="#dbeafe"
            iconColor="#2563eb"
            trendText={totalDelta.text}
            trendDirection={totalDelta.direction}
            trendSublabel={periodLabel}
            loading={showSkeleton}
            onClick={handleViewAllTickets}
          />
          <KpiStatCard
            variant="stacked"
            label="Resolved Tickets"
            value={data?.kpis.resolvedTickets.value ?? 0}
            icon={<CheckCircleIcon />}
            cardBg="#ecfdf5"
            cardBorderColor="#d1fae5"
            iconBg="#d1fae5"
            iconColor="#10b981"
            trendText={resolvedDelta.text}
            trendDirection={resolvedDelta.direction}
            trendSublabel={periodLabel}
            loading={showSkeleton}
            onClick={() => navigate('/admin/tickets?status=Resolved')}
          />
          <KpiStatCard
            variant="stacked"
            label="Open Tickets"
            value={data?.kpis.openTickets.value ?? 0}
            icon={<ClockIcon />}
            cardBg="#fff7ed"
            cardBorderColor="#fed7aa"
            iconBg="#ffedd5"
            iconColor="#ea580c"
            trendText={openDelta.text}
            trendDirection={openDelta.direction}
            trendSublabel={periodLabel}
            loading={showSkeleton}
            onClick={() => navigate('/admin/tickets?status=Open')}
          />
          <KpiStatCard
            variant="stacked"
            label="Total Agents"
            value={data?.kpis.totalAgents.value ?? 0}
            icon={<PeopleIcon />}
            cardBg="#f5f3ff"
            cardBorderColor="#ede9fe"
            iconBg="#ede9fe"
            iconColor="#7c3aed"
            trendText={`+${newAgents} new`}
            trendDirection={newAgents > 0 ? 'up' : 'neutral'}
            loading={showSkeleton}
            onClick={handleViewAllAgents}
          />
        </Box>

        {/* Row 2: Ticket Trends + Ticket Status Donut */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: 'minmax(0, 1.65fr) minmax(0, 1fr)',
            },
            gap: 2.5,
            alignItems: 'stretch',
          }}
        >
          <TicketTrendsCard
            points={data?.ticketTrends ?? []}
            range={range}
            onRangeChange={handleRangeChange}
            loading={showSkeleton}
          />
          <TicketStatusCard
            total={data?.statusSummary.total ?? 0}
            breakdown={data?.statusSummary.breakdown ?? []}
            loading={showSkeleton}
          />
        </Box>

        {/* Row 3: Recent Tickets + Agent Performance */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: 'minmax(0, 1.25fr) minmax(0, 1fr)',
            },
            gap: 2.5,
            alignItems: 'stretch',
          }}
        >
          <RecentTicketsCard
            tickets={data?.recentTickets ?? []}
            loading={showSkeleton}
            onViewTicket={handleViewTicket}
            onViewAll={handleViewAllTickets}
          />
          <AgentPerformanceCard
            agents={data?.agentPerformance ?? []}
            loading={showSkeleton}
            onSelectAgent={handleSelectAgent}
            onViewAll={handleViewAllAgents}
          />
        </Box>
      </Box>
    </AdminLayout>
  );
};

export default AdminDashboard;
