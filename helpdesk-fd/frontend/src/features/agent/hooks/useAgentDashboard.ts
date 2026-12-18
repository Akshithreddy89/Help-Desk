import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../constants/queryKeys';
import type { DashboardRange } from '../../admin/services/adminDashboard.service';
import { agentDashboardService } from '../services/agentDashboard.service';

/**
 * Fetches aggregated agent dashboard metrics, tabbed tickets, trends, and next meeting
 * with smooth range transitions.
 */
export function useAgentDashboard(range: DashboardRange) {
  return useQuery({
    queryKey: queryKeys.agent.dashboard(range),
    queryFn: ({ signal }) => agentDashboardService.getDashboardData(range, signal),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60, // 1 minute
  });
}
