import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Paper,
  Skeleton,
  Typography,
} from '@mui/material';
import {
  Check as CheckIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import StatusChip from '../../../../components/StatusChip';
import { formatShortDate } from '../../../../utils/ticketHelpers';
import type { RecentTicket } from '../../ai-assistant/types';

interface ActiveTicketTrackerProps {
  tickets: RecentTicket[];
  loading?: boolean;
  onViewTicket: (id: string) => void;
  onRaiseTicket: () => void;
}

const MILESTONE_STEPS = ['Created', 'Agent Assigned', 'Working', 'Resolved'] as const;

const getCompletedStepIndex = (ticket: RecentTicket): number => {
  const status = ticket.status;
  if (status === 'Resolved' || status === 'Closed') return 3;
  if (status === 'In Progress') return 2;
  if (ticket.assigned_agent_id) return 1;
  return 0;
};

/**
 * Displays active (Open / In Progress) tickets from the recent tickets list
 * with a 4-stage milestone progress bar and interactive carousel controls.
 */
const ActiveTicketTracker: React.FC<ActiveTicketTrackerProps> = React.memo(
  ({ tickets, loading = false, onViewTicket, onRaiseTicket }) => {
    const theme = useTheme();
    const primary = theme.palette.primary.main;
    const [selectedIndex, setSelectedIndex] = useState(0);

    const activeTickets = useMemo(
      () =>
        tickets.filter(
          (ticket) => ticket.status === 'Open' || ticket.status === 'In Progress',
        ),
      [tickets],
    );

    const safeIndex =
      activeTickets.length > 0 ? Math.min(selectedIndex, activeTickets.length - 1) : 0;
    const currentTicket = activeTickets[safeIndex];
    const completedStep = currentTicket ? getCompletedStepIndex(currentTicket) : 0;
    const progressPercent = (completedStep / (MILESTONE_STEPS.length - 1)) * 100;

    return (
      <Paper
        elevation={0}
        sx={{
          p: 2.75,
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minWidth: 0,
          height: '100%',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            mb: 2,
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0f172a' }}>
            Active Ticket Status Tracker
          </Typography>

          {!loading && activeTickets.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
              {activeTickets.length > 1 && (
                <IconButton
                  size="small"
                  aria-label="Previous active ticket"
                  onClick={() =>
                    setSelectedIndex(
                      (safeIndex - 1 + activeTickets.length) % activeTickets.length,
                    )
                  }
                  sx={{ p: 0.25, color: '#64748b' }}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
              )}
              <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
                {safeIndex + 1} of {activeTickets.length}
              </Typography>
              {activeTickets.length > 1 && (
                <IconButton
                  size="small"
                  aria-label="Next active ticket"
                  onClick={() =>
                    setSelectedIndex((safeIndex + 1) % activeTickets.length)
                  }
                  sx={{ p: 0.25, color: '#64748b' }}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          )}
        </Box>

        {/* Body */}
        {loading ? (
          <Box sx={{ py: 1 }}>
            <Skeleton width="70%" height={28} />
            <Skeleton width="45%" height={20} sx={{ mb: 3 }} />
            <Skeleton variant="rounded" height={54} />
          </Box>
        ) : !currentTicket ? (
          <Box
            sx={{
              py: 3,
              px: 2,
              textAlign: 'center',
              borderRadius: 2,
              bgcolor: '#f8fafc',
              border: '1px dashed #cbd5e1',
            }}
          >
            <Typography variant="body2" sx={{ color: '#475569', fontWeight: 600, mb: 0.5 }}>
              No active tickets right now
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1.5 }}>
              All of your recent support requests have been resolved or closed.
            </Typography>
            <Button
              size="small"
              variant="outlined"
              color="primary"
              onClick={onRaiseTicket}
              sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 600 }}
            >
              Raise New Ticket
            </Button>
          </Box>
        ) : (
          <Box sx={{ minWidth: 0 }}>
            {/* Ticket Summary Row */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 2,
                mb: 2.5,
              }}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  onClick={() => onViewTicket(currentTicket.id)}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.975rem',
                    color: '#0f172a',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    '&:hover': { color: 'primary.main' },
                  }}
                  title={`#${currentTicket.ticket_number}: ${currentTicket.subject}`}
                >
                  #{currentTicket.ticket_number}: {currentTicket.subject}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.35 }}>
                  {currentTicket.category} &bull; Submitted {formatShortDate(currentTicket.created_at)}
                </Typography>
              </Box>

              <StatusChip status={currentTicket.status} sx={{ flexShrink: 0 }} />
            </Box>

            {/* Milestone Stepper */}
            <Typography
              variant="caption"
              sx={{ color: '#475569', fontWeight: 600, display: 'block', mb: 1.75 }}
            >
              Milestone progress
            </Typography>

            <Box sx={{ position: 'relative', px: { xs: 1, sm: 2.5 }, mb: 2 }}>
              {/* Background Track */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 11,
                  left: { xs: '12%', sm: '14%' },
                  right: { xs: '12%', sm: '14%' },
                  height: 2,
                  bgcolor: '#e2e8f0',
                  zIndex: 0,
                }}
              >
                <Box
                  sx={{
                    width: `${progressPercent}%`,
                    height: '100%',
                    bgcolor: 'primary.main',
                    transition: 'width 0.3s ease',
                  }}
                />
              </Box>

              {/* Step Nodes */}
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 1,
                }}
              >
                {MILESTONE_STEPS.map((stepLabel, index) => {
                  const isCompleted = index <= completedStep;
                  return (
                    <Box
                      key={stepLabel}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                      }}
                    >
                      <Box
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          bgcolor: isCompleted ? 'primary.main' : '#e2e8f0',
                          color: isCompleted ? theme.palette.primary.contrastText : '#94a3b8',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: isCompleted
                            ? `0 0 0 4px ${alpha(primary, 0.14)}`
                            : 'none',
                          transition: 'all 0.25s ease',
                          mb: 0.85,
                        }}
                      >
                        {isCompleted && <CheckIcon sx={{ fontSize: 14 }} />}
                      </Box>
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: '0.72rem',
                          fontWeight: isCompleted ? 600 : 500,
                          color: isCompleted ? '#0f172a' : '#64748b',
                          lineHeight: 1.2,
                        }}
                      >
                        {stepLabel}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>

            {/* Pagination Dots */}
            {activeTickets.length > 1 && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 0.75,
                  pt: 0.5,
                }}
              >
                {activeTickets.map((ticket, index) => {
                  const isActive = index === safeIndex;
                  return (
                    <Box
                      key={ticket.id}
                      component="button"
                      type="button"
                      aria-label={`View active ticket ${index + 1}`}
                      onClick={() => setSelectedIndex(index)}
                      sx={{
                        p: 0,
                        border: 'none',
                        cursor: 'pointer',
                        width: isActive ? 20 : 6,
                        height: 6,
                        borderRadius: 999,
                        bgcolor: isActive ? 'primary.main' : '#cbd5e1',
                        transition: 'all 0.2s ease',
                      }}
                    />
                  );
                })}
              </Box>
            )}
          </Box>
        )}
      </Paper>
    );
  },
);

ActiveTicketTracker.displayName = 'ActiveTicketTracker';

export default ActiveTicketTracker;
