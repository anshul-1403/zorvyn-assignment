const express = require("express");
const router = express.Router();
const controller = require("./dashboard.controller");
const { authenticate } = require("../../middleware/auth");
const { authorize } = require("../../middleware/rbac");

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Aggregated analytics and summary endpoints
 */

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get the overall financial summary
 *     description: Returns total income, total expenses, net balance, and record counts. Accessible by all roles.
 *     responses:
 *       200:
 *         description: Financial summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_income:   { type: number, example: 85000.00 }
 *                     total_expenses: { type: number, example: 42000.50 }
 *                     net_balance:    { type: number, example: 43000.50 }
 *                     total_records:  { type: integer, example: 48 }
 *                     income_count:   { type: integer, example: 20 }
 *                     expense_count:  { type: integer, example: 28 }
 */
router.get("/summary", authenticate, controller.getSummary);

/**
 * @swagger
 * /api/dashboard/by-category:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get spending/income broken down by category
 *     description: Requires analyst or admin role.
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *         description: Filter to only income or only expense categories
 *     responses:
 *       200:
 *         description: Category breakdown with totals, averages, min/max
 *       403:
 *         description: Requires analyst or admin role
 */
router.get("/by-category", authenticate, authorize("analyst", "admin"), controller.getCategoryBreakdown);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get income/expense trends over time
 *     description: Returns monthly or weekly aggregated data. Requires analyst or admin role.
 *     parameters:
 *       - in: query
 *         name: period
 *         schema: { type: string, enum: [monthly, weekly], default: monthly }
 *         description: Aggregation period
 *       - in: query
 *         name: months
 *         schema: { type: integer, default: 12 }
 *         description: Number of past months (for monthly period)
 *       - in: query
 *         name: weeks
 *         schema: { type: integer, default: 8 }
 *         description: Number of past weeks (for weekly period)
 *     responses:
 *       200:
 *         description: Trend data with income, expenses, and net per period
 *       403:
 *         description: Requires analyst or admin role
 */
router.get("/trends", authenticate, authorize("analyst", "admin"), controller.getTrends);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get the most recent financial activity
 *     description: Returns the latest transactions. Accessible by all roles.
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10, maximum: 50 }
 *         description: Number of recent records to return
 *     responses:
 *       200:
 *         description: List of recent transactions
 */
router.get("/recent", authenticate, controller.getRecentActivity);

module.exports = router;
