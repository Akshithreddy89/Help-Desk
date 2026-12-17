import React, { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Skeleton,
  Typography,
} from '@mui/material';
import {
  CalendarTodayOutlined as CalendarIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Close as CloseIcon,
  ContentCopy as ContentCopyIcon,
  PhoneInTalkOutlined as PhoneIcon,
} from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import { getInitials } from '../../../../utils/ticketHelpers';
import { useToast } from '../../../../context/ToastContext';
import type { UpcomingAppointment } from '../../services/customerDashboard.service';

interface UpcomingAppointmentsCardProps {
  appointments: UpcomingAppointment[];
  loading?: boolean;
}

const formatLocalDateString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatMeetingDateLabel = (dateStr: string): string => {
  if (!dateStr) return '';
  const now = new Date();
  const todayStr = formatLocalDateString(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const tomorrowStr = formatLocalDateString(tomorrow);

  if (dateStr === todayStr) return 'Today';
  if (dateStr === tomorrowStr) return 'Tomorrow';

  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime12h = (timeStr: string): string => {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const minutes = minutesStr ?? '00';
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes} ${period}`;
};

/**
 * Displays the customer's upcoming scheduled support consultations fetched from meeting_bookings.
 */
const UpcomingAppointmentsCard: React.FC<UpcomingAppointmentsCardProps> = React.memo(
  ({ appointments, loading = false }) => {
    const theme = useTheme();
    const primary = theme.palette.primary.main;
    const { showToast } = useToast();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const safeIndex =
      appointments.length > 0 ? Math.min(selectedIndex, appointments.length - 1) : 0;
    const current = appointments[safeIndex];

    const agentFirst = current?.agent?.first_name || 'Support';
    const agentLast = current?.agent?.last_name || '';
    const agentDisplayName = current?.agent
      ? `Agent ${agentFirst}${agentLast ? ` ${agentLast[0]}.` : ''}`
      : 'Support Agent';
    const agentInitials = getInitials(agentFirst, agentLast);

    const handleCopyReference = async () => {
      if (!current?.booking_reference) return;
      try {
        await navigator.clipboard.writeText(current.booking_reference);
        showToast('Booking reference copied', 'success');
      } catch {
        showToast('Could not copy booking reference', 'error');
      }
    };

    return (
      <>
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
              Upcoming Appointments
            </Typography>

            {!loading && appointments.length > 1 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                <IconButton
                  size="small"
                  aria-label="Previous appointment"
                  onClick={() =>
                    setSelectedIndex(
                      (safeIndex - 1 + appointments.length) % appointments.length,
                    )
                  }
                  sx={{ p: 0.25, color: '#64748b' }}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
                  {safeIndex + 1} of {appointments.length}
                </Typography>
                <IconButton
                  size="small"
                  aria-label="Next appointment"
                  onClick={() =>
                    setSelectedIndex((safeIndex + 1) % appointments.length)
                  }
                  sx={{ p: 0.25, color: '#64748b' }}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              </Box>
            )}
          </Box>

          {/* Body */}
          {loading ? (
            <Box
              sx={{
                p: 2.25,
                borderRadius: 2.5,
                bgcolor: '#f8fafc',
                border: '1px solid #eef2f6',
              }}
            >
              <Skeleton width="65%" height={22} sx={{ mb: 1.5 }} />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Skeleton variant="circular" width={36} height={36} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton width="50%" height={20} />
                  <Skeleton width="70%" height={16} />
                </Box>
              </Box>
              <Skeleton variant="rounded" height={38} sx={{ borderRadius: 999 }} />
            </Box>
          ) : !current ? (
            <Box
              sx={{
                py: 3.5,
                px: 2,
                textAlign: 'center',
                borderRadius: 2.5,
                bgcolor: '#f8fafc',
                border: '1px dashed #cbd5e1',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.75,
              }}
            >
              <CalendarIcon sx={{ color: '#94a3b8', fontSize: 28 }} />
              <Typography variant="body2" sx={{ color: '#475569', fontWeight: 600 }}>
                No upcoming appointments
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b' }}>
                Your scheduled support calls will appear here.
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                p: 2.25,
                borderRadius: 2.5,
                bgcolor: alpha(primary, 0.035),
                border: `1px solid ${alpha(primary, 0.1)}`,
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: '#1e293b', mb: 1.75 }}
              >
                Scheduled support consultation
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.25 }}>
                <Avatar
                  sx={{
                    width: 38,
                    height: 38,
                    bgcolor: alpha(primary, 0.12),
                    color: 'primary.main',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                  }}
                >
                  {agentInitials}
                </Avatar>

                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: '#0f172a', lineHeight: 1.3 }}
                  >
                    {agentDisplayName}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: '#64748b', display: 'block', mt: 0.25 }}
                  >
                    {formatMeetingDateLabel(current.meeting_date)},{' '}
                    {formatTime12h(current.start_time)} - {formatTime12h(current.end_time)}
                  </Typography>
                </Box>
              </Box>

              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={() => setDetailsOpen(true)}
                sx={{
                  borderRadius: 999,
                  py: 1,
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: 'none',
                  '&:hover': {
                    boxShadow: `0 4px 12px ${alpha(primary, 0.25)}`,
                  },
                }}
              >
                Join Meeting
              </Button>
            </Box>
          )}
        </Paper>

        {/* Scheduled Call Details Modal */}
        {current && (
          <Dialog
            open={detailsOpen}
            onClose={() => setDetailsOpen(false)}
            maxWidth="xs"
            fullWidth
          >
            <DialogTitle
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                pb: 1,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PhoneIcon color="primary" fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  Scheduled Support Call
                </Typography>
              </Box>
              <IconButton size="small" onClick={() => setDetailsOpen(false)}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </DialogTitle>

            <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Status
                </Typography>
                <Chip
                  label={current.status}
                  size="small"
                  color="success"
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Support Agent
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#0f172a' }}>
                  {current.agent
                    ? `${current.agent.first_name} ${current.agent.last_name}`
                    : 'Assigned Support Agent'}
                </Typography>
                {current.agent?.email && (
                  <Typography variant="caption" color="text.secondary">
                    {current.agent.email}
                  </Typography>
                )}
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Date &amp; Time
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#0f172a' }}>
                  {formatMeetingDateLabel(current.meeting_date)} &bull;{' '}
                  {formatTime12h(current.start_time)} - {formatTime12h(current.end_time)}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Booking Reference
                </Typography>
                <Box
                  sx={{
                    mt: 0.5,
                    p: 1,
                    borderRadius: 1.5,
                    bgcolor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#334155' }}
                  >
                    {current.booking_reference}
                  </Typography>
                  <IconButton size="small" onClick={handleCopyReference} title="Copy reference">
                    <ContentCopyIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Box>
              </Box>
            </DialogContent>

            <DialogActions sx={{ px: 2.5, py: 1.5 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setDetailsOpen(false)}
                sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 600 }}
              >
                Close
              </Button>
            </DialogActions>
          </Dialog>
        )}
      </>
    );
  },
);

UpcomingAppointmentsCard.displayName = 'UpcomingAppointmentsCard';

export default UpcomingAppointmentsCard;
