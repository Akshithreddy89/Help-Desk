const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const DASHBOARD_RANGES = Object.freeze({
  "7d": 7,
  "30d": 30,
  "90d": 90,
});

/**
 * Validate whether a value is a well-formed UUID v1-v5 string.
 */
const isValidUUID = (value) =>
  typeof value === "string" && UUID_REGEX.test(value.trim());

/**
 * Escape SQL LIKE/ILIKE wildcard characters (%, _, \) in user search input.
 */
const escapeLikePattern = (value) => {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[\\%_]/g, "\\$&");
};

/**
 * Strictly parse dashboard range query parameter against an allowlist.
 * Returns { rangeKey, days } or null if an invalid value was explicitly provided.
 */
const parseDashboardRange = (range) => {
  if (range === undefined || range === null || range === "") {
    return { rangeKey: "30d", days: DASHBOARD_RANGES["30d"] };
  }

  if (typeof range !== "string") {
    return null;
  }

  const normalized = range.trim().toLowerCase();
  const days = DASHBOARD_RANGES[normalized];

  if (!days) {
    return null;
  }

  return { rangeKey: normalized, days };
};

module.exports = {
  isValidUUID,
  escapeLikePattern,
  parseDashboardRange,
};
