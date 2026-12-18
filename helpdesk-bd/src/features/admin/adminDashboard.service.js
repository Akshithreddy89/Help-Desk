const { QueryTypes } = require("sequelize");
const { Ticket, User, sequelize } = require("../../models");

const TICKET_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

const formatDayKey = (date) => date.toISOString().slice(0, 10);

const formatDayLabel = (date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

const calculateDeltaPercent = (current, previous) => {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Math.round(((current - previous) / previous) * 100);
};

/**
 * Fetch KPI summary metrics and period-over-period deltas using SQL FILTER counts.
 */
const getKpiSummary = async (days) => {
  const now = new Date();
  const currentStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const previousStart = new Date(now.getTime() - days * 2 * 24 * 60 * 60 * 1000);

  const [ticketRows, agentRows] = await Promise.all([
    sequelize.query(
      `
      SELECT
        COUNT(*)::int AS total_tickets,
        COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed'))::int AS resolved_tickets,
        COUNT(*) FILTER (WHERE status = 'Open')::int AS open_tickets,
        COUNT(*) FILTER (WHERE created_at >= :currentStart)::int AS current_total,
        COUNT(*) FILTER (WHERE created_at >= :previousStart AND created_at < :currentStart)::int AS previous_total,
        COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed') AND updated_at >= :currentStart)::int AS current_resolved,
        COUNT(*) FILTER (WHERE status IN ('Resolved', 'Closed') AND updated_at >= :previousStart AND updated_at < :currentStart)::int AS previous_resolved,
        COUNT(*) FILTER (WHERE status = 'Open' AND created_at >= :currentStart)::int AS current_open,
        COUNT(*) FILTER (WHERE status = 'Open' AND created_at >= :previousStart AND created_at < :currentStart)::int AS previous_open
      FROM tickets;
      `,
      {
        replacements: { currentStart, previousStart },
        type: QueryTypes.SELECT,
      }
    ),
    sequelize.query(
      `
      SELECT
        COUNT(*)::int AS total_agents,
        COUNT(*) FILTER (WHERE created_at >= :currentStart)::int AS new_agents
      FROM users
      WHERE role = 'AGENT';
      `,
      {
        replacements: { currentStart },
        type: QueryTypes.SELECT,
      }
    ),
  ]);

  const ticketMetrics = ticketRows[0] || {};
  const agentMetrics = agentRows[0] || {};

  return {
    totalTickets: {
      value: ticketMetrics.total_tickets || 0,
      deltaPercent: calculateDeltaPercent(
        ticketMetrics.current_total || 0,
        ticketMetrics.previous_total || 0
      ),
    },
    resolvedTickets: {
      value: ticketMetrics.resolved_tickets || 0,
      deltaPercent: calculateDeltaPercent(
        ticketMetrics.current_resolved || 0,
        ticketMetrics.previous_resolved || 0
      ),
    },
    openTickets: {
      value: ticketMetrics.open_tickets || 0,
      deltaPercent: calculateDeltaPercent(
        ticketMetrics.current_open || 0,
        ticketMetrics.previous_open || 0
      ),
    },
    totalAgents: {
      value: agentMetrics.total_agents || 0,
      newCount: agentMetrics.new_agents || 0,
    },
  };
};

/**
 * Fetch daily Created vs Resolved ticket counts for the requested day window, zero-filled.
 */
const getTicketTrends = async (days) => {
  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  const startDate = new Date(todayUtc);
  startDate.setUTCDate(todayUtc.getUTCDate() - (days - 1));

  const [createdRows, resolvedRows] = await Promise.all([
    sequelize.query(
      `
      SELECT TO_CHAR(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
      FROM tickets
      WHERE created_at >= :startDate
      GROUP BY day
      ORDER BY day ASC;
      `,
      {
        replacements: { startDate },
        type: QueryTypes.SELECT,
      }
    ),
    sequelize.query(
      `
      SELECT TO_CHAR(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
      FROM tickets
      WHERE status IN ('Resolved', 'Closed') AND updated_at >= :startDate
      GROUP BY day
      ORDER BY day ASC;
      `,
      {
        replacements: { startDate },
        type: QueryTypes.SELECT,
      }
    ),
  ]);

  const createdByDay = new Map(createdRows.map((row) => [row.day, row.count]));
  const resolvedByDay = new Map(resolvedRows.map((row) => [row.day, row.count]));

  const points = [];
  for (let i = 0; i < days; i += 1) {
    const cursor = new Date(startDate);
    cursor.setUTCDate(startDate.getUTCDate() + i);
    const dateKey = formatDayKey(cursor);

    points.push({
      date: dateKey,
      label: formatDayLabel(cursor),
      created: createdByDay.get(dateKey) || 0,
      resolved: resolvedByDay.get(dateKey) || 0,
    });
  }

  return points;
};

/**
 * Fetch ticket counts and percentages grouped across all 4 statuses.
 */
const getStatusBreakdown = async () => {
  const rows = await Ticket.findAll({
    attributes: [
      "status",
      [sequelize.fn("COUNT", sequelize.col("id")), "count"],
    ],
    group: ["status"],
    raw: true,
  });

  const countMap = new Map(
    rows.map((row) => [row.status, Number(row.count) || 0])
  );

  const total = TICKET_STATUSES.reduce(
    (sum, status) => sum + (countMap.get(status) || 0),
    0
  );

  const breakdown = TICKET_STATUSES.map((status) => {
    const count = countMap.get(status) || 0;
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return { status, count, percentage };
  });

  return { total, breakdown };
};

/**
 * Fetch the 5 most recent tickets with minimal customer display fields (no PII).
 */
const getRecentTickets = async () => {
  const tickets = await Ticket.findAll({
    limit: 5,
    order: [["created_at", "DESC"]],
    attributes: ["id", "ticket_number", "subject", "priority", "status", "created_at"],
    include: [
      {
        model: User,
        as: "customer",
        attributes: ["id", "first_name", "last_name"],
      },
    ],
  });

  return tickets.map((ticket) => ({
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
  }));
};

/**
 * Fetch top 5 agents by resolved & assigned ticket counts with SQL-calculated metrics.
 */
const getAgentPerformance = async () => {
  const rows = await sequelize.query(
    `
    SELECT
      u.id,
      u.first_name,
      u.last_name,
      COUNT(t.id)::int AS assigned_count,
      COUNT(t.id) FILTER (WHERE t.status IN ('Resolved', 'Closed'))::int AS resolved_count
    FROM users u
    LEFT JOIN tickets t ON t.assigned_agent_id = u.id
    WHERE u.role = 'AGENT'
    GROUP BY u.id, u.first_name, u.last_name
    ORDER BY resolved_count DESC, assigned_count DESC, u.first_name ASC
    LIMIT 5;
    `,
    {
      type: QueryTypes.SELECT,
    }
  );

  return rows.map((row) => {
    const assigned = row.assigned_count || 0;
    const resolved = row.resolved_count || 0;
    const resolutionRate =
      assigned > 0 ? Number(((resolved / assigned) * 100).toFixed(1)) : 0;

    return {
      id: row.id,
      first_name: row.first_name,
      last_name: row.last_name,
      assigned,
      resolved,
      resolutionRate,
    };
  });
};

/**
 * Aggregate all admin dashboard data in parallel.
 */
const getAdminDashboardData = async ({ rangeKey, days }) => {
  const [kpis, ticketTrends, statusSummary, recentTickets, agentPerformance] =
    await Promise.all([
      getKpiSummary(days),
      getTicketTrends(days),
      getStatusBreakdown(),
      getRecentTickets(),
      getAgentPerformance(),
    ]);

  return {
    range: rangeKey,
    kpis,
    ticketTrends,
    statusSummary,
    recentTickets,
    agentPerformance,
  };
};

module.exports = {
  getAdminDashboardData,
};
