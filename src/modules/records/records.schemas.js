const { z } = require("zod");

const VALID_CATEGORIES = [
  "salary", "freelance", "investment", "business", "other_income",
  "food", "transport", "utilities", "rent", "healthcare",
  "entertainment", "education", "shopping", "travel", "other_expense",
];

const createRecordSchema = z.object({
  amount: z
    .number({ required_error: "Amount is required", invalid_type_error: "Amount must be a number" })
    .positive("Amount must be a positive number")
    .multipleOf(0.01, "Amount can have at most 2 decimal places"),
  type: z.enum(["income", "expense"], {
    errorMap: () => ({ message: "Type must be either 'income' or 'expense'" }),
  }),
  category: z
    .string({ required_error: "Category is required" })
    .min(1, "Category cannot be empty")
    .max(100, "Category cannot exceed 100 characters")
    .trim(),
  date: z
    .string({ required_error: "Date is required" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .refine((d) => !isNaN(new Date(d).getTime()), "Date must be a valid calendar date"),
  notes: z
    .string()
    .max(500, "Notes cannot exceed 500 characters")
    .trim()
    .optional()
    .default(""),
});

const updateRecordSchema = createRecordSchema.partial();

const filterRecordsSchema = z.object({
  type: z.enum(["income", "expense"]).optional(),
  category: z.string().trim().optional(),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "startDate must be in YYYY-MM-DD format")
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "endDate must be in YYYY-MM-DD format")
    .optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
}).refine(
  (data) => {
    if (data.startDate && data.endDate) {
      return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
  },
  { message: "startDate must be before or equal to endDate", path: ["startDate"] }
);

module.exports = { createRecordSchema, updateRecordSchema, filterRecordsSchema, VALID_CATEGORIES };
