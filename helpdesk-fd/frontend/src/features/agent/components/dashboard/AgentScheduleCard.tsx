import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Skeleton,
  Typography,
} from '@mui/material';
import {
  ArrowForward as ArrowForwardIcon,
  CalendarMonthOutlined as CalendarIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  VideocamOutlined as VideocamIcon,
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import DashboardCard from '../../../../components/DashboardCard';
import { useAgentCalendarBookings } from '../../hooks/useAgentCalendar';
import AgentMeetingDetailsDialog, {
  type AgentMeetingInfo,
} from './AgentMeetingDetailsDialog';

interface AgentScheduleCardProps {
  selectedDate: string;
  onDateChange: (dateStr: string) => void;
  onViewCalendar: () => void;
  onManageSlots: () => void;
}

const DOT_COLORS = ['#10b981', '#2563eb', '#7c3aed', '#f59e0b'];

const shiftDate = (dateStr: string, deltaDays: number): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  dateObj.setDate(dateObj.getDate() + deltaDays);
  const nextY = dateObj.getFullYear();
  const nextM = String(dateObj.getMonth() + 1).padStart(2, '0');
  const nextD = String(dateObj.getDate()).padStart(2, '0');
  return `${nextY}-${nextM}-${nextD}`;
};

const formatScheduleHeaderDate = (dateStr: string): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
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

const AgentScheduleCard: React.FC<AgentScheduleCardProps> = React.memo(
  ({ selectedDate, onDateChange, onViewCalendar, onManageSlots }) => {
    const [activeMeeting, setActiveMeeting] = useState<AgentMeetingInfo | null>(null);

    const { data: bookings = [], isLoading } = useAgentCalendarBookings(
      selectedDate,
      selectedDate,
    );

    const confirmedBookings = useMemo(
      () => bookings.filter((b) => b.status === 'CONFIRMED'),
      [bookings],
    );

    return (
      <>
        <DashboardCard
          title="My Schedule"
          icon={<CalendarIcon fontSize="small" />}
          action={
            <Button
              size="small"
              variant="text"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              onClick={onViewCalendar}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              View Calendar
            </Button>
          }
        >
          {/* Date Stepper Bar */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 1,
              py: 0.75,
              mb: 1.75,
              borderRadius: 2,
              bgcolor: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <IconButton
              size="small"
              aria-label="Previous day"
              onClick={() => onDateChange(shiftDate(selectedDate, -1))}
              sx={{ color: '#64748b' }}
            >
              <ChevronLeftIcon fontSize="small" />
            </IconButton>

            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
              {formatScheduleHeaderDate(selectedDate)}
            </Typography>

            <IconButton
              size="small"
              aria-label="Next day"
              onClick={() => onDateChange(shiftDate(selectedDate, 1))}
              sx={{ color: '#64748b' }}
            >
              <ChevronRightIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Schedule Items */}
          {isLoading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              <Skeleton variant="rounded" height={48} sx={{ borderRadius: 2 }} />
              <Skeleton variant="rounded" height={48} sx={{ borderRadius: 2 }} />
              <Skeleton variant="rounded" height={48} sx={{ borderRadius: 2 }} />
            </Box>
          ) : confirmedBookings.length === 0 ? (
            <Box
              sx={{
                py: 4,
                px: 2,
                textAlign: 'center',
                borderRadius: 2.5,
                bgcolor: '#f8fafc',
                border: '1px dashed #cbd5e1',
              }}
            >
              <Typography variant="body2" sx={{ color: '#475569', fontWeight: 600, mb: 0.5 }}>
                No meetings scheduled
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mb: 1.5 }}>
                You have no booked consultations on this date.
              </Typography>
              <Button
                size="small"
                variant="outlined"
                onClick={onManageSlots}
                sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 600 }}
              >
                Manage Slots
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.15 }}>
              {confirmedBookings.map((booking, index) => {
                const dotColor = DOT_COLORS[index % DOT_COLORS.length];
                return (
                  <Box
                    key={booking.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                      px: 1.5,
                      py: 1.15,
                      borderRadius: 2,
                      border: '1px solid #eef2f6',
                      bgcolor: '#ffffff',
                      '&:hover': {
                        bgcolor: '#f8fafc',
                        borderColor: '#e2e8f0',
                      },
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 600,
                          color: '#334155',
                          whiteSpace: 'nowrap',
                          minWidth: 112,
                        }}
                      >
                        {formatTime12h(booking.start_time)} – {formatTime12h(booking.end_time)}
                      </Typography>

                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.85,
                          minWidth: 0,
                        }}
                      >
                        <Box
                          sx={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            bgcolor: dotColor,
                            flexShrink: 0,
                          }}
                        />
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            color: '#1e293b',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontSize: '0.83rem',
                          }}
                          title={`Customer Meeting • ${booking.customer_name}`}
                        >
                          {booking.customer_name}
                        </Typography>
                      </Box>
                    </Box>

                    <IconButton
                      size="small"
                      aria-label={`View meeting with ${booking.customer_name}`}
                      onClick={() => setActiveMeeting(booking)}
                      sx={{
                        bgcolor: alpha('#2563eb', 0.1),
                        color: '#2563eb',
                        borderRadius: 1.5,
                        p: 0.65,
                        '&:hover': {
                          bgcolor: alpha('#2563eb', 0.18),
                        },
                      }}
                    >
                      <VideocamIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                );
              })}
            </Box>
          )}
        </DashboardCard>

        <AgentMeetingDetailsDialog
          open={Boolean(activeMeeting)}
          meeting={activeMeeting}
          onClose={() => setActiveMeeting(null)}
        />
      </>
    );
  },
);

AgentScheduleCard.displayName = 'AgentScheduleCard';

export default AgentScheduleCard;
