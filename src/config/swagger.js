const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Finance Dashboard API",
      version: "1.0.0",
      description: `
A RESTful API for a finance dashboard system with role-based access control.

## Authentication
Most endpoints require a Bearer JWT token in the Authorization header:
\`\`\`
Authorization: Bearer <your_token>
\`\`\`

## Roles
- **viewer** — Can view records and basic dashboard summary
- **analyst** — Can view records, create/update records, and access detailed analytics
- **admin** — Full access including user management and record deletion

## Demo Credentials (after running seed script)
| Email | Password | Role |
|---|---|---|
| admin@finance.dev | Admin@123 | admin |
| analyst@finance.dev | Analyst@123 | analyst |
| viewer@finance.dev | Viewer@123 | viewer |
      `,
      contact: {
        name: "Finance API Support",
      },
    },
    servers: [
      {
        url: "http://localhost:{port}",
        variables: {
          port: { default: "3000" },
        },
        description: "Local development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["viewer", "analyst", "admin"] },
            status: { type: "string", enum: ["active", "inactive"] },
            created_at: { type: "string", format: "date-time" },
          },
        },
        FinancialRecord: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            user_id: { type: "string" },
            amount: { type: "number", minimum: 0.01 },
            type: { type: "string", enum: ["income", "expense"] },
            category: { type: "string" },
            date: { type: "string", format: "date" },
            notes: { type: "string" },
            created_at: { type: "string", format: "date-time" },
          },
        },
        ApiError: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
            details: { type: "object", nullable: true },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/modules*.routes.js"],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
