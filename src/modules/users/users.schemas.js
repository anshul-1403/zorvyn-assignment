const { z } = require("zod");

const updateRoleSchema = z.object({
  role: z.enum(["viewer", "analyst", "admin"], {
    errorMap: () => ({ message: "Role must be one of: viewer, analyst, admin" }),
  }),
});

const updateStatusSchema = z.object({
  status: z.enum(["active", "inactive"], {
    errorMap: () => ({ message: "Status must be either: active or inactive" }),
  }),
});

module.exports = { updateRoleSchema, updateStatusSchema };
