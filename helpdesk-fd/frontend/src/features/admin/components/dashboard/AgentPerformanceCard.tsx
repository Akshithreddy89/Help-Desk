import React from 'react';
import {
  Avatar,
  Box,
  Button,
  LinearProgress,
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
  PeopleOutlined as PeopleOutlinedIcon,
} from '@mui/icons-material';
import DashboardCard from '../../../../components/DashboardCard';
import { getInitials, stringToColor } from '../../../../utils/ticketHelpers';
import type { AgentPerformanceItem } from '../../services/adminDashboard.service';

interface AgentPerformanceCardProps {
  agents: AgentPerformanceItem[];
  loading?: boolean;
  onSelectAgent: (agentId: string) => void;
  onViewAll: () => void;
}

const AgentPerformanceCard: React.FC<AgentPerformanceCardProps> = React.memo(
  ({ agents, loading = false, onSelectAgent, onViewAll }) => {
    return (
      <DashboardCard
        title="Agent Performance"
        icon={<PeopleOutlinedIcon fontSize="small" />}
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
          <Table size="small" sx={{ minWidth: 420 }}>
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
                <TableCell>Agent</TableCell>
                <TableCell align="center">Assigned</TableCell>
                <TableCell align="center">Resolved</TableCell>
                <TableCell>Resolution Rate</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={`agent-skeleton-${idx}`}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                        <Skeleton variant="circular" width={30} height={30} />
                        <Skeleton width={96} />
                      </Box>
                    </TableCell>
                    <TableCell align="center"><Skeleton width={32} sx={{ mx: 'auto' }} /></TableCell>
                    <TableCell align="center"><Skeleton width={32} sx={{ mx: 'auto' }} /></TableCell>
                    <TableCell><Skeleton width={110} /></TableCell>
                  </TableRow>
                ))
              ) : agents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, borderBottom: 'none' }}>
                    <Typography variant="body2" color="text.secondary">
                      No agents found.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                agents.map((agent, index) => {
                  const fullName = `${agent.first_name} ${agent.last_name}`;
                  return (
                    <TableRow
                      key={agent.id}
                      hover
                      onClick={() => onSelectAgent(agent.id)}
                      sx={{
                        cursor: 'pointer',
                        '& td': {
                          py: 1.35,
                          borderBottom:
                            index === agents.length - 1 ? 'none' : '1px solid #f1f5f9',
                          fontSize: '0.82rem',
                          color: '#334155',
                        },
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Avatar
                            sx={{
                              width: 30,
                              height: 30,
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              bgcolor: stringToColor(fullName),
                            }}
                          >
                            {getInitials(agent.first_name, agent.last_name)}
                          </Avatar>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}
                          >
                            {fullName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        {agent.assigned}
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        {agent.resolved}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: '#0f172a',
                              minWidth: 44,
                              fontSize: '0.8rem',
                            }}
                          >
                            {agent.resolutionRate.toFixed(1)}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(100, Math.max(0, agent.resolutionRate))}
                            sx={{
                              flex: 1,
                              minWidth: 56,
                              height: 6,
                              borderRadius: 999,
                              bgcolor: '#e2e8f0',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: '#10b981',
                                borderRadius: 999,
                              },
                            }}
                          />
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </DashboardCard>
    );
  },
);

AgentPerformanceCard.displayName = 'AgentPerformanceCard';

export default AgentPerformanceCard;
