import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box } from '@mui/material';
import {
  AccessTimeOutlined as ClockIcon,
  CheckCircleOutlined as CheckCircleIcon,
  ConfirmationNumberOutlined as TicketIcon,
  StarBorderRounded as StarIcon,
} from '@mui/icons-material';
import AgentLayout from '../components/AgentLayout';
import KpiStatCard from '../../../components/KpiStatCard';
import AgentDashboardHeader from '../components/dashboard/AgentDashboardHeader';
import AgentMyTicketsCard from '../components/dashboard/AgentMyTicketsCard';
import AgentScheduleCard from '../components/dashboard/AgentScheduleCard';
import AgentTicketTrendsCard from '../components/dashboard/AgentTicketTrendsCard';
import AgentPerformanceRingCard from '../components/dashboard/AgentPerformanceRingCard';
import AgentQuickActionsCard from '../components/dashboard/AgentQuickActionsCard';
import { useAgentDashboard } from '../hooks/useAgentDashboard';
import type { DashboardRange } from '../../admin/services/adminDashboard.service';

const getTodayDateString = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getStoredFirstName = (): string => {
  try {
    const raw = localStorage.getItem('user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.first_name) return parsed.first_name;
    }
  } catch {
    // Ignore invalid localStorage payload
  }
  return 'Agent';
};

const AgentDashboard: React.FC = () => {
  const [range, setRange] = useState<DashboardRange>('7d');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString);
  const navigate = useNavigate();

  const firstName = useMemo(() => getStoredFirstName(), []);
  const { data, isLoading, isPlaceholderData, error } = useAgentDashboard(range);

  const handleRangeChange = useCallback((nextRange: DashboardRange) => {
    setRange(nextRange);
  }, []);

  const handleDateChange = useCallback((nextDate: string) => {
    setSelectedDate(nextDate);
  }, []);

  const handleViewTicket = useCallback(
    (id: string) => navigate(`/agent/tickets/${id}`),
    [navigate],
  );

  const handleViewAllTickets = useCallback(
    () => navigate('/agent/my-tickets'),
    [navigate],
  );

  const handleViewCalendar = useCallback(
    () => navigate('/agent/calendar'),
    [navigate],
  );

  const handleManageSlots = useCallback(
    () => navigate('/agent/slots'),
    [navigate],
  );

  const showSkeleton = isLoading && !isPlaceholderData;
  const kpis = data?.kpis ?? {
    myTickets: 0,
    inProgress: 0,
    resolvedToday: 0,
    resolutionRate: 0,
    resolutionRateDelta: 0,
  };

  const rateDelta = kpis.resolutionRateDelta;
  const rateDeltaText =
    rateDelta > 0 ? `+${rateDelta}%` : rateDelta < 0 ? `${rateDelta}%` : undefined;
  const rateDeltaDirection =
    rateDelta > 0 ? 'up' : rateDelta < 0 ? 'down' : 'neutral';

  const errorMessage =
    error instanceof Error
      ? error.message
      : error
        ? 'Failed to load agent dashboard data.'
        : null;

  return (
    <AgentLayout>
      <Box
        sx={{
          p: { xs: 2.5, md: 3 },
          width: '100%',
          maxWidth: 1400,
          mx: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
          boxSizing: 'border-box',
          opacity: isPlaceholderData ? 0.8 : 1,
          transition: 'opacity 0.2s ease',
        }}
      >
        {/* Header */}
        <AgentDashboardHeader
          firstName={firstName}
          selectedDate={selectedDate}
          onDateChange={handleDateChange}
        />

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
            labelPosition="top"
            showArrow
            label="My Tickets"
            value={kpis.myTickets}
            icon={<TicketIcon />}
            cardBg="#f0f7ff"
            cardBorderColor="#dbeafe"
            iconBg="#dbeafe"
            iconColor="#2563eb"
            trendSublabel="Assigned to you"
            loading={showSkeleton}
            onClick={handleViewAllTickets}
          />
          <KpiStatCard
            variant="stacked"
            labelPosition="top"
            showArrow
            label="In Progress"
            value={kpis.inProgress}
            icon={<ClockIcon />}
            cardBg="#eef2ff"
            cardBorderColor="#e0e7ff"
            iconBg="#dbeafe"
            iconColor="#2563eb"
            trendSublabel="Currently working"
            loading={showSkeleton}
            onClick={() => navigate('/agent/my-tickets?status=In%20Progress')}
          />
          <KpiStatCard
            variant="stacked"
            labelPosition="top"
            showArrow
            label="Resolved Today"
            value={kpis.resolvedToday}
            icon={<CheckCircleIcon />}
            cardBg="#ecfdf5"
            cardBorderColor="#d1fae5"
            iconBg="#d1fae5"
            iconColor="#10b981"
            trendSublabel="Great work!"
            loading={showSkeleton}
            onClick={() => navigate('/agent/my-tickets?status=Resolved')}
          />
          <KpiStatCard
            variant="stacked"
            labelPosition="top"
            showArrow
            label="Resolution Rate"
            value={`${kpis.resolutionRate}%`}
            icon={<StarIcon />}
            cardBg="#f5f3ff"
            cardBorderColor="#ede9fe"
            iconBg="#ede9fe"
            iconColor="#7c3aed"
            inlineTrendText={rateDeltaText}
            inlineTrendDirection={rateDeltaDirection}
            loading={showSkeleton}
            onClick={handleViewAllTickets}
          />
        </Box>

        {/* Row 2: Ticket Trends + Your Performance + Quick Actions */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, minmax(0, 1fr))',
              lg: 'minmax(0, 1.35fr) minmax(0, 1fr) minmax(0, 0.85fr)',
            },
            gap: 2.5,
            alignItems: 'stretch',
          }}
        >
          <AgentTicketTrendsCard
            points={data?.ticketTrends ?? []}
            range={range}
            onRangeChange={handleRangeChange}
            loading={showSkeleton}
          />
          <AgentPerformanceRingCard
            performance={
              data?.performance ?? {
                resolutionRate: 0,
                resolvedTotal: 0,
                avgResponseHours: null,
                avgResolutionHours: null,
              }
            }
            loading={showSkeleton}
          />
          <AgentQuickActionsCard
            nextMeeting={data?.nextMeeting ?? null}
            onViewAllTickets={handleViewAllTickets}
            onUpdateAvailability={handleManageSlots}
            onViewCalendar={handleViewCalendar}
          />
        </Box>

        {/* Row 3: Tabbed My Tickets + My Schedule */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: 'minmax(0, 1.75fr) minmax(0, 1fr)',
            },
            gap: 2.5,
            alignItems: 'stretch',
          }}
        >
          <AgentMyTicketsCard
            counts={
              data?.ticketCounts ?? { assigned: 0, inProgress: 0, resolved: 0 }
            }
            buckets={
              data?.tickets ?? { assigned: [], inProgress: [], resolved: [] }
            }
            loading={showSkeleton}
            onViewTicket={handleViewTicket}
            onViewAll={handleViewAllTickets}
          />
          <AgentScheduleCard
            selectedDate={selectedDate}
            onDateChange={handleDateChange}
            onViewCalendar={handleViewCalendar}
            onManageSlots={handleManageSlots}
          />
        </Box>
      </Box>
    </AgentLayout>
  );
};

export default AgentDashboard;
