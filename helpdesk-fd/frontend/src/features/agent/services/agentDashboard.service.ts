import axiosInstance from '../../../utils/axios';
import type { DashboardRange } from '../../admin/services/adminDashboard.service';

export interface AgentDashboardKpis {
  myTickets: number;
  inProgress: number;
  resolvedToday: number;
  resolutionRate: number;
  resolutionRateDelta: number;
}

export interface AgentTicketCounts {
  assigned: number;
  inProgress: number;
  resolved: number;
}

export interface AgentDashboardTicketItem {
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

export interface AgentTicketBuckets {
  assigned: AgentDashboardTicketItem[];
  inProgress: AgentDashboardTicketItem[];
  resolved: AgentDashboardTicketItem[];
}

export interface AgentTrendPoint {
  date: string;
  label: string;
  assigned: number;
  resolved: number;
}

export interface AgentPerformanceMetrics {
  resolutionRate: number;
  resolvedTotal: number;
  avgResponseHours: number | null;
  avgResolutionHours: number | null;
}

export interface AgentUpcomingMeeting {
  id: string;
  booking_reference: string;
  meeting_date: string;
  start_time: string;
  end_time: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: string;
}

export interface AgentDashboardData {
  range: DashboardRange;
  kpis: AgentDashboardKpis;
  ticketCounts: AgentTicketCounts;
  tickets: AgentTicketBuckets;
  ticketTrends: AgentTrendPoint[];
  performance: AgentPerformanceMetrics;
  nextMeeting: AgentUpcomingMeeting | null;
}

export const agentDashboardService = {
  /**
   * Fetch aggregated agent dashboard metrics, ticket buckets, trends, and next meeting.
   */
  async getDashboardData(
    range: DashboardRange,
    signal?: AbortSignal,
  ): Promise<AgentDashboardData> {
    const response = await axiosInstance.get('/agent/dashboard', {
      params: { range },
      signal,
    });
    return response.data.data;
  },
};
