import React, { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Tooltip, Typography, Zoom } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  AutoAwesome as AutoAwesomeIcon,
  ChatBubbleOutlined as ChatBubbleOutlineIcon,
  CheckCircleOutlined as CheckCircleOutlineIcon,
  PhoneOutlined as PhoneOutlinedIcon,
} from '@mui/icons-material';
import CustomerLayout from '../components/CustomerLayout';
import RaiseTicketDialog from '../components/RaiseTicketDialog';
import WelcomeBanner from '../components/dashboard/WelcomeBanner';
import KpiStatCard from '../components/dashboard/KpiStatCard';
import ActiveTicketTracker from '../components/dashboard/ActiveTicketTracker';
import UpcomingAppointmentsCard from '../components/dashboard/UpcomingAppointmentsCard';
import RecentTicketsTable from '../components/dashboard/RecentTicketsTable';
import { useCustomerProfile } from '../hooks/useCustomerProfile';
import {
  useCustomerDashboardSummary,
  useCustomerRecentTickets,
} from '../hooks/useCustomerDashboard';

const AiAssistantPanel = lazy(() => import('../ai-assistant/components/AiAssistantPanel'));

const getStoredFirstName = (): string => {
  try {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.first_name) return parsed.first_name;
    }
  } catch {
    // Ignore invalid localStorage payload
  }
  return 'Customer';
};

const CustomerDashboard: React.FC = () => {
  const [aiOpen, setAiOpen] = useState(false);
  const [raiseTicketOpen, setRaiseTicketOpen] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();
  const primary = theme.palette.primary.main;

  const { data: profile } = useCustomerProfile();
  const {
    data: summary,
    isLoading: summaryLoading,
    error: summaryError,
  } = useCustomerDashboardSummary();
  const {
    data: recentTickets = [],
    isLoading: recentTicketsLoading,
    error: recentTicketsError,
  } = useCustomerRecentTickets();

  const firstName = useMemo(
    () => profile?.first_name || getStoredFirstName(),
    [profile?.first_name],
  );

  const handleOpenRaiseTicket = useCallback(() => setRaiseTicketOpen(true), []);
  const handleCloseRaiseTicket = useCallback(() => setRaiseTicketOpen(false), []);
  const handleViewTicket = useCallback(
    (id: string) => navigate(`/customer/tickets/${id}`),
    [navigate],
  );
  const handleViewAllTickets = useCallback(
    () => navigate('/customer/tickets'),
    [navigate],
  );

  const stats = summary?.stats ?? {
    totalTickets: 0,
    activeTickets: 0,
    resolvedTickets: 0,
    scheduledCalls: 0,
  };

  const errorMessage =
    (summaryError instanceof Error && summaryError.message) ||
    (recentTicketsError instanceof Error && recentTicketsError.message) ||
    (summaryError || recentTicketsError ? 'Some dashboard data could not be loaded.' : null);

  return (
    <CustomerLayout
      aside={
        aiOpen ? (
          <Suspense fallback={null}>
            <AiAssistantPanel onClose={() => setAiOpen(false)} />
          </Suspense>
        ) : undefined
      }
      asideCollapsed={false}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1360,
          mx: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          pb: 8,
          minWidth: 0,
        }}
      >
        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

        {/* 1. Welcome Banner */}
        <WelcomeBanner firstName={firstName} onRaiseTicket={handleOpenRaiseTicket} />

        {/* 2. KPI Stat Cards Row */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 2.25,
          }}
        >
          <KpiStatCard
            label="Total Tickets"
            value={stats.totalTickets}
            icon={<ChatBubbleOutlineIcon fontSize="small" />}
            loading={summaryLoading}
            onClick={handleViewAllTickets}
          />
          <KpiStatCard
            label="Active Tickets"
            value={stats.activeTickets}
            icon={<ChatBubbleOutlineIcon fontSize="small" />}
            loading={summaryLoading}
            onClick={handleViewAllTickets}
          />
          <KpiStatCard
            label="Resolved"
            value={stats.resolvedTickets}
            icon={<CheckCircleOutlineIcon fontSize="small" />}
            loading={summaryLoading}
            onClick={handleViewAllTickets}
          />
          <KpiStatCard
            label="Scheduled Calls"
            value={stats.scheduledCalls}
            icon={<PhoneOutlinedIcon fontSize="small" />}
            loading={summaryLoading}
          />
        </Box>

        {/* 3. Active Ticket Status Tracker + Upcoming Appointments */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: aiOpen ? '1fr' : 'minmax(0, 7fr) minmax(0, 5fr)',
              xl: 'minmax(0, 7fr) minmax(0, 5fr)',
            },
            gap: 2.5,
            alignItems: 'stretch',
          }}
        >
          <ActiveTicketTracker
            tickets={recentTickets}
            loading={recentTicketsLoading}
            onViewTicket={handleViewTicket}
            onRaiseTicket={handleOpenRaiseTicket}
          />
          <UpcomingAppointmentsCard
            appointments={summary?.upcomingAppointments ?? []}
            loading={summaryLoading}
          />
        </Box>

        {/* 4. Recent Support Tickets Table */}
        <RecentTicketsTable
          tickets={recentTickets}
          loading={recentTicketsLoading}
          onViewTicket={handleViewTicket}
          onViewAll={handleViewAllTickets}
        />
      </Box>

      {/* Raise New Ticket Dialog */}
      <RaiseTicketDialog open={raiseTicketOpen} onClose={handleCloseRaiseTicket} />

      {/* Floating Ask AI Button — hides when 70:30 panel is open */}
      <Zoom in={!aiOpen} timeout={200} unmountOnExit>
        <Tooltip title="Ask AI Assistant" placement="left">
          <Button
            variant="contained"
            color="primary"
            onClick={() => setAiOpen(true)}
            aria-label="Open AI Assistant"
            startIcon={<AutoAwesomeIcon sx={{ color: '#34d399', fontSize: 18 }} />}
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1200,
              borderRadius: 999,
              px: 2.5,
              py: 1.15,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.88rem',
              boxShadow: `0 8px 24px ${alpha(primary, 0.32)}`,
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 12px 28px ${alpha(primary, 0.4)}`,
              },
              transition: 'all 0.2s ease',
            }}
          >
            <Typography component="span" sx={{ fontWeight: 700, fontSize: '0.88rem' }}>
              Ask AI
            </Typography>
          </Button>
        </Tooltip>
      </Zoom>
    </CustomerLayout>
  );
};

export default CustomerDashboard;
