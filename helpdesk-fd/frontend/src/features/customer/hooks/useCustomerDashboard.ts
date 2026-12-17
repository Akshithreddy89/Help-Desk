import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../constants/queryKeys';
import { customerDashboardService } from '../services/customerDashboard.service';
import { getRecentTickets } from '../ai-assistant/services/aiAssistant.service';

/**
 * Fetches customer dashboard KPIs and upcoming scheduled calls from the database.
 */
export function useCustomerDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.customer.dashboardSummary(),
    queryFn: () => customerDashboardService.getDashboardSummary(),
    staleTime: 1000 * 60, // 1 minute
  });
}

/**
 * Reuses the customer recent-5-tickets endpoint for both Recent Support Tickets
 * and Active Ticket Status Tracker with shared React Query caching.
 */
export function useCustomerRecentTickets() {
  return useQuery({
    queryKey: queryKeys.customer.recentTickets(),
    queryFn: () => getRecentTickets(),
    staleTime: 1000 * 60, // 1 minute
  });
}
