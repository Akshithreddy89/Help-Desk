import axiosInstance from '../../../utils/axios';

export interface CustomerDashboardStats {
  totalTickets: number;
  activeTickets: number;
  resolvedTickets: number;
  scheduledCalls: number;
}

export interface ScheduledAgent {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

export interface UpcomingAppointment {
  id: string;
  slot_id: string;
  booking_reference: string;
  meeting_date: string;
  start_time: string;
  end_time: string;
  status: string;
  agent: ScheduledAgent | null;
}

export interface CustomerDashboardSummary {
  stats: CustomerDashboardStats;
  upcomingAppointments: UpcomingAppointment[];
}

export const customerDashboardService = {
  /**
   * Fetch aggregated ticket KPI counts and upcoming scheduled calls for the customer dashboard.
   */
  async getDashboardSummary(): Promise<CustomerDashboardSummary> {
    const response = await axiosInstance.get('/customer/dashboard-summary');
    return response.data.data;
  },
};
