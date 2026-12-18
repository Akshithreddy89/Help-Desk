import React from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import {
  Close as CloseIcon,
  ContentCopy as ContentCopyIcon,
  VideocamOutlined as VideocamIcon,
} from '@mui/icons-material';
import { useToast } from '../../../../context/ToastContext';

export interface AgentMeetingInfo {
  id: string;
  booking_reference: string;
  meeting_date: string;
  start_time: string;
  end_time: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  status: string;
}

interface AgentMeetingDetailsDialogProps {
  open: boolean;
  meeting: AgentMeetingInfo | null;
  onClose: () => void;
}

const formatTime12h = (timeStr: string): string => {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const minutes = minutesStr ?? '00';
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes} ${period}`;
};

const formatDateReadable = (dateStr: string): string => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Shared modal showing booked customer consultation details for the Agent.
 */
const AgentMeetingDetailsDialog: React.FC<AgentMeetingDetailsDialogProps> = ({
  open,
  meeting,
  onClose,
}) => {
  const { showToast } = useToast();

  if (!meeting) return null;

  const handleCopyReference = async () => {
    try {
      await navigator.clipboard.writeText(meeting.booking_reference);
      showToast('Booking reference copied', 'success');
    } catch {
      showToast('Could not copy booking reference', 'error');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <VideocamIcon color="primary" fontSize="small" />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem' }}>
            Customer Meeting Details
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Status
          </Typography>
          <Chip
            label={meeting.status}
            size="small"
            color="success"
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Customer
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#0f172a' }}>
            {meeting.customer_name}
          </Typography>
          {meeting.customer_email && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {meeting.customer_email}
            </Typography>
          )}
          {meeting.customer_phone && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {meeting.customer_phone}
            </Typography>
          )}
        </Box>

        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Date &amp; Time
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#0f172a' }}>
            {formatDateReadable(meeting.meeting_date)} &bull;{' '}
            {formatTime12h(meeting.start_time)} – {formatTime12h(meeting.end_time)}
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
              {meeting.booking_reference}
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
          onClick={onClose}
          sx={{ borderRadius: 999, textTransform: 'none', fontWeight: 600 }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AgentMeetingDetailsDialog;
