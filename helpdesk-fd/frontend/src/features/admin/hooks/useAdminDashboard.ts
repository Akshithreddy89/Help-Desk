import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../constants/queryKeys';
import {
  adminDashboardService,
  type DashboardRange,
} from '../services/adminDashboard.service';

/**
 * Fetches aggregated admin dashboard metrics, trends, status distribution,
 * recent tickets, and agent performance with smooth range transitions.
 */
export function useAdminDashboard(range: DashboardRange) {
  return useQuery({
    queryKey: queryKeys.admin.dashboard(range),
    queryFn: ({ signal }) => adminDashboardService.getDashboardData(range, signal),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60, // 1 minute
  });
}
