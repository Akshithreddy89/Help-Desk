import React from 'react';
import {
  Box,
  Button,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import CategoryBadge from '../../../../components/CategoryBadge';
import StatusChip from '../../../../components/StatusChip';
import { formatShortDate } from '../../../../utils/ticketHelpers';
import type { RecentTicket } from '../../ai-assistant/types';

interface RecentTicketsTableProps {
  tickets: RecentTicket[];
  loading?: boolean;
  onViewTicket: (id: string) => void;
  onViewAll: () => void;
}

/**
 * Displays the customer's 5 most recent support tickets in a clean, theme-aware table.
 */
const RecentTicketsTable: React.FC<RecentTicketsTableProps> = React.memo(
  ({ tickets, loading = false, onViewTicket, onViewAll }) => {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 2.75,
          borderRadius: 3,
          border: '1px solid #e2e8f0',
          bgcolor: '#ffffff',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          minWidth: 0,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1.75,
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0f172a' }}>
            Recent Support Tickets
          </Typography>
          <Button
            size="small"
            variant="text"
            color="primary"
            onClick={onViewAll}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            View All
          </Button>
        </Box>

        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 620 }}>
            <TableHead>
              <TableRow
                sx={{
                  '& th': {
                    color: '#64748b',
                    fontWeight: 600,
                    fontSize: '0.78rem',
                    borderBottom: '1px solid #e2e8f0',
                    py: 1.25,
                    whiteSpace: 'nowrap',
                  },
                }}
              >
                <TableCell>Ticket ID</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Category Badge</TableCell>
                <TableCell>Status Badge</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width="85%" /></TableCell>
                    <TableCell><Skeleton width={72} height={24} /></TableCell>
                    <TableCell><Skeleton width={76} height={24} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell align="right"><Skeleton width={36} sx={{ ml: 'auto' }} /></TableCell>
                  </TableRow>
                ))
              ) : tickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, borderBottom: 'none' }}>
                    <Typography variant="body2" color="text.secondary">
                      No support tickets submitted yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                tickets.map((ticket, index) => (
                  <TableRow
                    key={ticket.id}
                    hover
                    sx={{
                      '& td': {
                        py: 1.5,
                        borderBottom:
                          index === tickets.length - 1 ? 'none' : '1px solid #f1f5f9',
                        fontSize: '0.85rem',
                        color: '#334155',
                      },
                    }}
                  >
                    <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {ticket.ticket_number}
                    </TableCell>
                    <TableCell
                      sx={{
                        maxWidth: 320,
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
                      <CategoryBadge category={ticket.category} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <StatusChip status={ticket.status} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', color: '#475569' }}>
                      {formatShortDate(ticket.created_at)}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button
                        size="small"
                        variant="text"
                        color="primary"
                        onClick={() => onViewTicket(ticket.id)}
                        sx={{
                          textTransform: 'none',
                          textDecoration: 'underline',
                          fontWeight: 600,
                          minWidth: 'auto',
                          px: 1,
                          '&:hover': {
                            textDecoration: 'underline',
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
      </Paper>
    );
  },
);

RecentTicketsTable.displayName = 'RecentTicketsTable';

export default RecentTicketsTable;
