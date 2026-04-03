const express = require("express");
const router = express.Router();
const controller = require("./records.controller");
const { authenticate } = require("../../middleware/auth");
const { authorize } = require("../../middleware/rbac");
const { validate } = require("../../middleware/validate");
const { createRecordSchema, updateRecordSchema, filterRecordsSchema } = require("./records.schemas");

/**
 * @swagger
 * tags:
 *   name: Financial Records
 *   description: CRUD operations for financial transactions
 */

/**
 * @swagger
 * /api/records:
 *   get:
 *     tags: [Financial Records]
 *     summary: List financial records with optional filters
 *     description: Available to all authenticated users. Supports filtering by type, category, date range, and keyword search.
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *         description: Filter by transaction type
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         description: Filter by category (partial match)
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *         description: Filter records on or after this date (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *         description: Filter records on or before this date (YYYY-MM-DD)
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search in notes and category fields
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Paginated list of records
 *       400:
 *         description: Invalid filter parameters
 */
router.get(
  "/",
  authenticate,
  validate(filterRecordsSchema, "query"),
  controller.getAllRecords
);

/**
 * @swagger
 * /api/records/{id}:
 *   get:
 *     tags: [Financial Records]
 *     summary: Get a single financial record by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Financial record details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FinancialRecord'
 *       404:
 *         description: Record not found
 */
router.get("/:id", authenticate, controller.getRecordById);

/**
 * @swagger
 * /api/records:
 *   post:
 *     tags: [Financial Records]
 *     summary: Create a new financial record
 *     description: Requires analyst or admin role.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount:
 *                 type: number
 *                 minimum: 0.01
 *                 example: 5000.00
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *                 example: income
 *               category:
 *                 type: string
 *                 example: salary
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-03-15"
 *               notes:
 *                 type: string
 *                 example: "March salary payment"
 *     responses:
 *       201:
 *         description: Record created
 *       400:
 *         description: Validation error
 *       403:
 *         description: Requires analyst or admin role
 */
router.post(
  "/",
  authenticate,
  authorize("analyst", "admin"),
  validate(createRecordSchema),
  controller.createRecord
);

/**
 * @swagger
 * /api/records/{id}:
 *   put:
 *     tags: [Financial Records]
 *     summary: Update a financial record
 *     description: Requires analyst or admin role. Supports partial updates.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount: { type: number }
 *               type: { type: string, enum: [income, expense] }
 *               category: { type: string }
 *               date: { type: string, format: date }
 *               notes: { type: string }
 *     responses:
 *       200:
 *         description: Record updated
 *       403:
 *         description: Requires analyst or admin role
 *       404:
 *         description: Record not found
 */
router.put(
  "/:id",
  authenticate,
  authorize("analyst", "admin"),
  validate(updateRecordSchema),
  controller.updateRecord
);

/**
 * @swagger
 * /api/records/{id}:
 *   delete:
 *     tags: [Financial Records]
 *     summary: Soft-delete a financial record
 *     description: Requires admin role. Records are soft-deleted (not physically removed).
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record deleted
 *       403:
 *         description: Requires admin role
 *       404:
 *         description: Record not found
 */
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  controller.deleteRecord
);

module.exports = router;
