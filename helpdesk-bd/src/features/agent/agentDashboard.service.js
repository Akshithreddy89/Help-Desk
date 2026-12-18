const { Op, QueryTypes } = require("sequelize");
const { Ticket, User, MeetingBooking, sequelize } = require("../../models");

const formatDayKey = (date) => date.toISOString().slice(0, 10);

const formatDayLabel = (date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatLocalTime = (date) => {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
};

/**
 * Compute agent KPIs, resolution rate delta, average resolution hours,
 * and average first-response hours directly in PostgreSQL.
 */
const getAgentKpisAndPerformance = async (agentId) => {
  const now = new Date();
  const todayStartUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const current30Start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const previous30Start = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [ticketRows, responseRows] = await Promise.all([
    sequelize.query(
      `
      SELECT
        COUNT(*) FILTER (WHERE status IN ('Open', 'In Progress'))::int AS assigned_active,
        COUNT(*) FILTER (WHERE status = 'In Progress')::int AS in_progress,
        COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed') AND updated_at >= :todayStartUtc)::int AS resolved_today,
        COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed'))::int AS resolved_total,
        COUNT(*)::int AS total_all_time,
        COUNT(*) FILTER (WHERE created_at >= :current30Start)::int AS current_30_total,
        COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed') AND created_at >= :current30Start)::int AS current_30_resolved,
        COUNT(*) FILTER (WHERE created_at >= :previous30Start AND created_at < :current30Start)::int AS previous_30_total,
        COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed') AND created_at >= :previous30Start AND created_at < :current30Start)::int AS previous_30_resolved,
        AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 3600.0)
          FILTER (WHERE status IN ('Resolved', 'Closed') AND updated_at >= created_at) AS avg_resolution_hours
      FROM tickets
      WHERE assigned_agent_id = :agentId;
      `,
      {
        replacements: {
          agentId,
          todayStartUtc,
          current30Start,
          previous30Start,
        },
        type: QueryTypes.SELECT,
      }
    ),
    sequelize.query(
      `
      SELECT
        AVG(EXTRACT(EPOCH FROM (first_reply.first_reply_at - t.created_at)) / 3600.0) AS avg_first_response_hours
      FROM tickets t
      INNER JOIN (
        SELECT ticket_id, MIN(created_at) AS first_reply_at
        FROM ticket_comments
        WHERE sender_id = :agentId
        GROUP BY ticket_id
      ) AS first_reply ON first_reply.ticket_id = t.id
      WHERE t.assigned_agent_id = :agentId
        AND first_reply.first_reply_at >= t.created_at;
      `,
      {
        replacements: { agentId },
        type: QueryTypes.SELECT,
      }
    ),
  ]);

  const metrics = ticketRows[0] || {};
  const responseMetrics = responseRows[0] || {};

  const totalAllTime = metrics.total_all_time || 0;
  const resolvedTotal = metrics.resolved_total || 0;
  const resolutionRate =
    totalAllTime > 0 ? Math.round((resolvedTotal / totalAllTime) * 100) : 0;

  const current30Total = metrics.current_30_total || 0;
  const current30Resolved = metrics.current_30_resolved || 0;
  const previous30Total = metrics.previous_30_total || 0;
  const previous30Resolved = metrics.previous_30_resolved || 0;

  const current30Rate =
    current30Total > 0 ? Math.round((current30Resolved / current30Total) * 100) : 0;
  const previous30Rate =
    previous30Total > 0
      ? Math.round((previous30Resolved / previous30Total) * 100)
      : 0;
  const resolutionRateDelta =
    previous30Total > 0 ? current30Rate - previous30Rate : 0;

  const avgResponseHours =
    responseMetrics.avg_first_response_hours !== null &&
    responseMetrics.avg_first_response_hours !== undefined
      ? Number(Number(responseMetrics.avg_first_response_hours).toFixed(1))
      : null;

  const avgResolutionHours =
    metrics.avg_resolution_hours !== null &&
    metrics.avg_resolution_hours !== undefined
      ? Number(Number(metrics.avg_resolution_hours).toFixed(1))
      : null;

  return {
    kpis: {
      myTickets: metrics.assigned_active || 0,
      inProgress: metrics.in_progress || 0,
      resolvedToday: metrics.resolved_today || 0,
      resolutionRate,
      resolutionRateDelta,
    },
    counts: {
      assigned: metrics.assigned_active || 0,
      inProgress: metrics.in_progress || 0,
      resolved: resolvedTotal,
    },
    performance: {
      resolutionRate,
      resolvedTotal,
      avgResponseHours,
      avgResolutionHours,
    },
  };
};

const mapTicketBucketRow = (ticket) => ({
  id: ticket.id,
  ticket_number: ticket.ticket_number,
  subject: ticket.subject,
  priority: ticket.priority,
  status: ticket.status,
  created_at: ticket.created_at,
  customer: ticket.customer
    ? {
        id: ticket.customer.id,
        first_name: ticket.customer.first_name,
        last_name: ticket.customer.last_name,
      }
    : null,
});

const fetchTicketBucket = async (agentId, statuses) => {
  const rows = await Ticket.findAll({
    where: {
      assigned_agent_id: agentId,
      status: { [Op.in]: statuses },
    },
    limit: 5,
    order: [["created_at", "DESC"]],
    attributes: [
      "id",
      "ticket_number",
      "subject",
      "priority",
      "status",
      "created_at",
    ],
    include: [
      {
        model: User,
        as: "customer",
        attributes: ["id", "first_name", "last_name"],
      },
    ],
  });

  return rows.map(mapTicketBucketRow);
};

/**
 * Fetch top 5 tickets for each dashboard tab (Assigned, In Progress, Resolved) in parallel.
 */
const getAgentTicketBuckets = async (agentId) => {
  const [assigned, inProgress, resolved] = await Promise.all([
    fetchTicketBucket(agentId, ["Open", "In Progress"]),
    fetchTicketBucket(agentId, ["In Progress"]),
    fetchTicketBucket(agentId, ["Resolved", "Closed"]),
  ]);

  return { assigned, inProgress, resolved };
};

/**
 * Fetch daily UTC Assigned vs Resolved ticket counts for the agent, zero-filled.
 */
const getAgentTicketTrends = async (agentId, days) => {
  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const startDate = new Date(todayUtc);
  startDate.setUTCDate(todayUtc.getUTCDate() - (days - 1));

  const [assignedRows, resolvedRows] = await Promise.all([
    sequelize.query(
      `
      SELECT TO_CHAR(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
      FROM tickets
      WHERE assigned_agent_id = :agentId
        AND created_at >= :startDate
      GROUP BY day
      ORDER BY day ASC;
      `,
      {
        replacements: { agentId, startDate },
        type: QueryTypes.SELECT,
      }
    ),
    sequelize.query(
      `
      SELECT TO_CHAR(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
      FROM tickets
      WHERE assigned_agent_id = :agentId
        AND status IN ('Resolved', 'Closed')
        AND updated_at >= :startDate
      GROUP BY day
      ORDER BY day ASC;
      `,
      {
        replacements: { agentId, startDate },
        type: QueryTypes.SELECT,
      }
    ),
  ]);

  const assignedByDay = new Map(assignedRows.map((row) => [row.day, row.count]));
  const resolvedByDay = new Map(resolvedRows.map((row) => [row.day, row.count]));

  const points = [];
  for (let i = 0; i < days; i += 1) {
    const cursor = new Date(startDate);
    cursor.setUTCDate(startDate.getUTCDate() + i);
    const dateKey = formatDayKey(cursor);

    points.push({
      date: dateKey,
      label: formatDayLabel(cursor),
      assigned: assignedByDay.get(dateKey) || 0,
      resolved: resolvedByDay.get(dateKey) || 0,
    });
  }

  return points;
};

/**
 * Fetch the agent's next upcoming confirmed meeting booking for Quick Actions.
 */
const getNextUpcomingMeeting = async (agentId) => {
  const now = new Date();
  const todayStr = formatLocalDate(now);
  const currentTimeStr = formatLocalTime(now);

  const upcomingBookings = await MeetingBooking.findAll({
    where: {
      agent_id: agentId,
      status: "CONFIRMED",
      meeting_date: { [Op.gte]: todayStr },
    },
    order: [
      ["meeting_date", "ASC"],
      ["start_time", "ASC"],
    ],
    limit: 5,
    attributes: [
      "id",
      "booking_reference",
      "meeting_date",
      "start_time",
      "end_time",
      "customer_name",
      "customer_email",
      "customer_phone",
      "status",
    ],
  });

  const next = upcomingBookings.find(
    (booking) =>
      booking.meeting_date > todayStr ||
      (booking.meeting_date === todayStr && booking.end_time >= currentTimeStr)
  );

  if (!next) return null;

  return {
    id: next.id,
    booking_reference: next.booking_reference,
    meeting_date: next.meeting_date,
    start_time: next.start_time,
    end_time: next.end_time,
    customer_name: next.customer_name,
    customer_email: next.customer_email,
    customer_phone: next.customer_phone,
    status: next.status,
  };
};

/**
 * Aggregate all agent dashboard metrics, ticket buckets, trends, and next meeting in parallel.
 */
const getAgentDashboardData = async ({ agentId, rangeKey, days }) => {
  const [summary, ticketBuckets, ticketTrends, nextMeeting] = await Promise.all([
    getAgentKpisAndPerformance(agentId),
    getAgentTicketBuckets(agentId),
    getAgentTicketTrends(agentId, days),
    getNextUpcomingMeeting(agentId),
  ]);

  return {
    range: rangeKey,
    kpis: summary.kpis,
    ticketCounts: summary.counts,
    tickets: ticketBuckets,
    ticketTrends,
    performance: summary.performance,
    nextMeeting,
  };
};

module.exports = {
  getAgentDashboardData,
};
