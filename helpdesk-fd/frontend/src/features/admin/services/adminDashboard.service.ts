import axiosInstance from '../../../utils/axios';

export type DashboardRange = '7d' | '30d' | '90d';

export interface KpiDeltaMetric {
  value: number;
  deltaPercent: number;
}

export interface AgentCountMetric {
  value: number;
  newCount: number;
}

export interface AdminKpis {
  totalTickets: KpiDeltaMetric;
  resolvedTickets: KpiDeltaMetric;
  openTickets: KpiDeltaMetric;
  totalAgents: AgentCountMetric;
}

export interface TicketTrendPoint {
  date: string;
  label: string;
  created: number;
  resolved: number;
}

export interface StatusBreakdownItem {
  status: string;
  count: number;
  percentage: number;
}

export interface AdminDashboardStatusSummary {
  total: number;
  breakdown: StatusBreakdownItem[];
}

export interface AdminDashboardRecentTicket {
  id: string;
  ticket_number: string;
  subject: string;
  priority: string;
  status: string;
  created_at: string;
  customer: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
}

export interface AgentPerformanceItem {
  id: string;
  first_name: string;
  last_name: string;
  assigned: number;
  resolved: number;
  resolutionRate: number;
}

export interface AdminDashboardData {
  range: DashboardRange;
  kpis: AdminKpis;
  ticketTrends: TicketTrendPoint[];
  statusSummary: AdminDashboardStatusSummary;
  recentTickets: AdminDashboardRecentTicket[];
  agentPerformance: AgentPerformanceItem[];
}

export const adminDashboardService = {
  /**
   * Fetch aggregated admin dashboard analytics for the requested time window.
   */
  async getDashboardData(
    range: DashboardRange,
    signal?: AbortSignal,
  ): Promise<AdminDashboardData> {
    const response = await axiosInstance.get('/admin/dashboard', {
      params: { range },
      signal,
    });
    return response.data.data;
  },
};
