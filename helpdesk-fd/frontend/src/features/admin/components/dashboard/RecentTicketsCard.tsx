import React from 'react';
import {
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
import DashboardCard from '../../../../components/DashboardCard';
import PriorityChip from '../../../../components/PriorityChip';
import StatusChip from '../../../../components/StatusChip';
import { formatDateTimeShort } from '../../../../utils/ticketHelpers';
import type { AdminDashboardRecentTicket } from '../../services/adminDashboard.service';

interface RecentTicketsCardProps {
  tickets: AdminDashboardRecentTicket[];
  loading?: boolean;
  onViewTicket: (id: string) => void;
  onViewAll: () => void;
}

const RecentTicketsCard: React.FC<RecentTicketsCardProps> = React.memo(
  ({ tickets, loading = false, onViewTicket, onViewAll }) => {
    return (
      <DashboardCard
        title="Recent Tickets"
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
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 560 }}>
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
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={`recent-skeleton-${idx}`}>
                    <TableCell><Skeleton width={70} /></TableCell>
                    <TableCell><Skeleton width="90%" /></TableCell>
                    <TableCell><Skeleton width={90} /></TableCell>
                    <TableCell><Skeleton width={56} height={24} /></TableCell>
                    <TableCell><Skeleton width={72} height={24} /></TableCell>
                    <TableCell><Skeleton width={100} /></TableCell>
                  </TableRow>
                ))
              ) : tickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, borderBottom: 'none' }}>
                    <Typography variant="body2" color="text.secondary">
                      No tickets found.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                tickets.map((ticket, index) => (
                  <TableRow
                    key={ticket.id}
                    hover
                    onClick={() => onViewTicket(ticket.id)}
                    sx={{
                      cursor: 'pointer',
                      '& td': {
                        py: 1.35,
                        borderBottom:
                          index === tickets.length - 1 ? 'none' : '1px solid #f1f5f9',
                        fontSize: '0.82rem',
                        color: '#334155',
                      },
                    }}
                  >
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap', color: '#334155' }}>
                      #{ticket.ticket_number}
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

RecentTicketsCard.displayName = 'RecentTicketsCard';

export default RecentTicketsCard;
