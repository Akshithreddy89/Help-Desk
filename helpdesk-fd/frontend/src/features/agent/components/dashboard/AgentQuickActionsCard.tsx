import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import {
  BoltOutlined as BoltOutlinedIcon,
  ConfirmationNumberOutlined as TicketIcon,
  EventAvailableOutlined as SlotsIcon,
  VideocamOutlined as VideocamIcon,
} from '@mui/icons-material';
import DashboardCard from '../../../../components/DashboardCard';
import type { AgentUpcomingMeeting } from '../../services/agentDashboard.service';
import AgentMeetingDetailsDialog from './AgentMeetingDetailsDialog';

interface AgentQuickActionsCardProps {
  nextMeeting: AgentUpcomingMeeting | null;
  onViewAllTickets: () => void;
  onUpdateAvailability: () => void;
  onViewCalendar: () => void;
}

const AgentQuickActionsCard: React.FC<AgentQuickActionsCardProps> = React.memo(
  ({ nextMeeting, onViewAllTickets, onUpdateAvailability, onViewCalendar }) => {
    const [meetingOpen, setMeetingOpen] = useState(false);

    const handleJoinMeeting = () => {
      if (nextMeeting) {
        setMeetingOpen(true);
      } else {
        onViewCalendar();
      }
    };

    return (
      <>
        <DashboardCard
          title="Quick Actions"
          icon={<BoltOutlinedIcon fontSize="small" />}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <Button
              fullWidth
              variant="contained"
              color="primary"
              startIcon={<TicketIcon fontSize="small" />}
              onClick={onViewAllTickets}
              sx={{
                borderRadius: 2,
                py: 1.1,
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: 'none',
              }}
            >
              View All Tickets
            </Button>

            <Button
              fullWidth
              variant="outlined"
              color="primary"
              startIcon={<SlotsIcon fontSize="small" />}
              onClick={onUpdateAvailability}
              sx={{
                borderRadius: 2,
                py: 1.1,
                fontWeight: 600,
                textTransform: 'none',
                borderColor: '#e2e8f0',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'transparent',
                },
              }}
            >
              Update Availability
            </Button>

            <Button
              fullWidth
              variant="outlined"
              color="primary"
              startIcon={<VideocamIcon fontSize="small" />}
              onClick={handleJoinMeeting}
              sx={{
                borderRadius: 2,
                py: 1.1,
                fontWeight: 600,
                textTransform: 'none',
                borderColor: '#e2e8f0',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'transparent',
                },
              }}
            >
              Join Meeting
            </Button>
          </Box>
        </DashboardCard>

        <AgentMeetingDetailsDialog
          open={meetingOpen}
          meeting={nextMeeting}
          onClose={() => setMeetingOpen(false)}
        />
      </>
    );
  },
);

AgentQuickActionsCard.displayName = 'AgentQuickActionsCard';

export default AgentQuickActionsCard;
