const dashboardService = require("./dashboard.service");
const { sendSuccess } = require("../../utils/ApiResponse");

function getSummary(req, res, next) {
  try {
    const summary = dashboardService.getSummary();
    return sendSuccess(res, { data: summary, message: "Dashboard summary retrieved." });
  } catch (err) { next(err); }
}

function getCategoryBreakdown(req, res, next) {
  try {
    const type = req.query.type || undefined;
    const breakdown = dashboardService.getCategoryBreakdown(type);
    return sendSuccess(res, {
      data: breakdown,
      message: `Category breakdown retrieved${type ? ` for type: ${type}` : ""}.`,
    });
  } catch (err) { next(err); }
}

function getTrends(req, res, next) {
  try {
    const period = req.query.period === "weekly" ? "weekly" : "monthly";
    const months = parseInt(req.query.months, 10) || 12;
    const weeks  = parseInt(req.query.weeks, 10) || 8;

    const data = period === "weekly"
      ? dashboardService.getWeeklyTrends(weeks)
      : dashboardService.getMonthlyTrends(months);

    return sendSuccess(res, {
      data,
      message: `${period === "weekly" ? "Weekly" : "Monthly"} trends retrieved.`,
    });
  } catch (err) { next(err); }
}

function getRecentActivity(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
    const records = dashboardService.getRecentActivity(limit);
    return sendSuccess(res, {
      data: records,
      message: `Last ${records.length} transaction(s) retrieved.`,
    });
  } catch (err) { next(err); }
}

module.exports = { getSummary, getCategoryBreakdown, getTrends, getRecentActivity };
