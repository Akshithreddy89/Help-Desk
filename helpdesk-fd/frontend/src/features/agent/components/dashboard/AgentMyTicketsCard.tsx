import React, { useState } from 'react';
import {
  Box,
  Button,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  ArrowForward as ArrowForwardIcon,
  ConfirmationNumberOutlined as TicketIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import DashboardCard from '../../../../components/DashboardCard';
import PriorityChip from '../../../../components/PriorityChip';
import StatusChip from '../../../../components/StatusChip';
import { formatDateTimeShort } from '../../../../utils/ticketHelpers';
import type {
  AgentDashboardTicketItem,
  AgentTicketBuckets,
  AgentTicketCounts,
} from '../../services/agentDashboard.service';

type TicketTab = 'assigned' | 'inProgress' | 'resolved';

interface AgentMyTicketsCardProps {
  counts: AgentTicketCounts;
  buckets: AgentTicketBuckets;
  loading?: boolean;
  onViewTicket: (id: string) => void;
  onViewAll: () => void;
}

const TAB_CONFIG: { key: TicketTab; label: string }[] = [
  { key: 'assigned', label: 'Assigned' },
  { key: 'inProgress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
];

const AgentMyTicketsCard: React.FC<AgentMyTicketsCardProps> = React.memo(
  ({ counts, buckets, loading = false, onViewTicket, onViewAll }) => {
    const theme = useTheme();
    const [activeTab, setActiveTab] = useState<TicketTab>('assigned');

    const rows: AgentDashboardTicketItem[] = buckets[activeTab] || [];

    return (
      <DashboardCard
        title="My Tickets"
        icon={<TicketIcon fontSize="small" />}
        action={
          <Button
            size="small"
            variant="text"
            endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
            onClick={onViewAll}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            View All
          </Button>
        }
      >
        {/* Filter Pill Tabs */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {TAB_CONFIG.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = counts[tab.key];
            return (
              <Button
                key={tab.key}
                size="small"
                variant={isActive ? 'contained' : 'text'}
                onClick={() => setActiveTab(tab.key)}
                sx={{
                  borderRadius: 2,
                  px: 1.75,
                  py: 0.6,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  boxShadow: 'none',
                  ...(isActive
                    ? {
                        bgcolor: 'primary.main',
                        color: theme.palette.primary.contrastText,
                        '&:hover': { bgcolor: 'primary.main', boxShadow: 'none' },
                      }
                    : {
                        bgcolor: '#f1f5f9',
                        color: '#475569',
                        '&:hover': { bgcolor: '#e2e8f0' },
                      }),
                }}
              >
                {tab.label} ({count})
              </Button>
            );
          })}
        </Box>

        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: '#f8fafc',
                  '& th': {
                    color: '#64748b',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    borderBottom: '1px solid #e2e8f0',
                    py: 1.15,
                    whiteSpace: 'nowrap',
                  },
                }}
              >
                <TableCell>#</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <TableRow key={`agent-ticket-skeleton-${idx}`}>
                    <TableCell><Skeleton width={68} /></TableCell>
                    <TableCell><Skeleton width="85%" /></TableCell>
                    <TableCell><Skeleton width={90} /></TableCell>
                    <TableCell><Skeleton width={56} height={24} /></TableCell>
                    <TableCell><Skeleton width={74} height={24} /></TableCell>
                    <TableCell><Skeleton width={100} /></TableCell>
                    <TableCell align="right"><Skeleton width={48} sx={{ ml: 'auto' }} /></TableCell>
                  </TableRow>
                ))
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4, borderBottom: 'none' }}>
                    <Typography variant="body2" color="text.secondary">
                      No tickets in this view.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((ticket, index) => (
                  <TableRow
                    key={ticket.id}
                    hover
                    sx={{
                      '& td': {
                        py: 1.25,
                        borderBottom: index === rows.length - 1 ? 'none' : '1px solid #f1f5f9',
                        fontSize: '0.82rem',
                        color: '#334155',
                      },
                    }}
                  >
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {ticket.ticket_number}
                    </TableCell>
                    <TableCell
                      sx={{
                        maxWidth: 190,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontWeight: 500,
                        color: '#0f172a',
                      }}
                      title={ticket.subject}
                    >
                      {ticket.subject}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {ticket.customer
                        ? `${ticket.customer.first_name} ${ticket.customer.last_name}`
                        : '-'}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <PriorityChip priority={ticket.priority} variant="pill" />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <StatusChip status={ticket.status} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', color: '#64748b' }}>
                      {formatDateTimeShort(ticket.created_at)}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button
                        size="small"
                        variant="outlined"
                        color="inherit"
                        onClick={() => onViewTicket(ticket.id)}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          borderColor: '#e2e8f0',
                          color: '#334155',
                          borderRadius: 1.5,
                          px: 1.5,
                          py: 0.25,
                          minWidth: 'auto',
                          '&:hover': {
                            borderColor: 'primary.main',
                            color: 'primary.main',
                            bgcolor: 'transparent',
                          },
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </DashboardCard>
    );
  },
);

AgentMyTicketsCard.displayName = 'AgentMyTicketsCard';

export default AgentMyTicketsCard;
