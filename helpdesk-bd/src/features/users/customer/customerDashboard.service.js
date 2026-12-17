const { Op } = require("sequelize");
const { Ticket, MeetingBooking, User, sequelize } = require("../../../models");

/**
 * Format a Date object as local YYYY-MM-DD for DATEONLY comparisons.
 */
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Format a Date object as local HH:MM:SS for TIME comparisons.
 */
const formatLocalTime = (date) => {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
};

/**
 * Fetch aggregated ticket counts by status for a customer using SQL GROUP BY.
 */
const getTicketStats = async (customerId) => {
  const rows = await Ticket.findAll({
    where: { customer_id: customerId },
    attributes: [
      "status",
      [sequelize.fn("COUNT", sequelize.col("id")), "count"],
    ],
    group: ["status"],
    raw: true,
  });

  let totalTickets = 0;
  let activeTickets = 0;
  let resolvedTickets = 0;

  for (const row of rows) {
    const count = Number(row.count) || 0;
    totalTickets += count;

    if (row.status === "Open" || row.status === "In Progress") {
      activeTickets += count;
    } else if (row.status === "Resolved" || row.status === "Closed") {
      resolvedTickets += count;
    }
  }

  return {
    totalTickets,
    activeTickets,
    resolvedTickets,
  };
};

/**
 * Fetch upcoming confirmed scheduled calls for a customer matched by email.
 */
const getUpcomingScheduledCalls = async (customerEmail) => {
  if (!customerEmail || !customerEmail.trim()) {
    return [];
  }

  const now = new Date();
  const todayStr = formatLocalDate(now);
  const currentTimeStr = formatLocalTime(now);

  const bookings = await MeetingBooking.findAll({
    where: {
      customer_email: { [Op.iLike]: customerEmail.trim() },
      status: "CONFIRMED",
      meeting_date: { [Op.gte]: todayStr },
    },
    include: [
      {
        model: User,
        as: "agent",
        attributes: ["id", "first_name", "last_name", "email"],
      },
    ],
    order: [
      ["meeting_date", "ASC"],
      ["start_time", "ASC"],
    ],
    attributes: [
      "id",
      "slot_id",
      "agent_id",
      "status",
      "meeting_date",
      "start_time",
      "end_time",
      "booking_reference",
    ],
  });

  // Exclude meetings from today whose end_time has already passed
  return bookings
    .filter(
      (booking) =>
        booking.meeting_date > todayStr ||
        (booking.meeting_date === todayStr && booking.end_time >= currentTimeStr)
    )
    .map((booking) => ({
      id: booking.id,
      slot_id: booking.slot_id,
      booking_reference: booking.booking_reference,
      meeting_date: booking.meeting_date,
      start_time: booking.start_time,
      end_time: booking.end_time,
      status: booking.status,
      agent: booking.agent
        ? {
            id: booking.agent.id,
            first_name: booking.agent.first_name,
            last_name: booking.agent.last_name,
            email: booking.agent.email,
          }
        : null,
    }));
};

/**
 * Fetch KPI stats and upcoming scheduled calls in parallel for the customer dashboard.
 */
const getCustomerDashboardSummary = async ({ customerId, customerEmail }) => {
  const [ticketStats, upcomingAppointments] = await Promise.all([
    getTicketStats(customerId),
    getUpcomingScheduledCalls(customerEmail),
  ]);

  return {
    stats: {
      ...ticketStats,
      scheduledCalls: upcomingAppointments.length,
    },
    upcomingAppointments,
  };
};

module.exports = {
  getCustomerDashboardSummary,
};
