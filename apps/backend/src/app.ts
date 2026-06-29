import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { config } from "./config";
import { errorPlugin } from "./middleware/error.middleware";
import { auditPlugin } from "./middleware/audit.middleware";
import { authRoutes } from "./modules/auth/auth.controller";
import { patientRoutes } from "./modules/patient/patient.controller";
import { appointmentRoutes } from "./modules/appointment/appointment.controller";
import { medicalRecordRoutes } from "./modules/medical-record/medical-record.controller";
import { billingRoutes } from "./modules/billing/billing.controller";
import { staffRoutes } from "./modules/staff/staff.controller";
import { dashboardRoutes } from "./modules/dashboard/dashboard.controller";
import { emailRoutes } from "./modules/email/email.controller";

export const app = new Elysia()
  .use(
    cors({
      origin: [config.frontendUrl, "http://localhost:3000"],
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Tenant-Slug"],
    })
  )
  .use(errorPlugin)
  .use(auditPlugin)

  .get("/", () => ({
    name: "Hospital Management SaaS API",
    version: "0.1.0",
    status: "healthy",
    timestamp: new Date().toISOString(),
  }))

  .get("/health", () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
  }))

  .group("/api", (app) =>
    app
      .use(authRoutes)
      .use(patientRoutes)
      .use(appointmentRoutes)
      .use(medicalRecordRoutes)
      .use(billingRoutes)
      .use(staffRoutes)
      .use(dashboardRoutes)
      .use(emailRoutes)
  )

  .listen(config.port);

console.log(`🏥 Hospital Management API running at http://localhost:${config.port}`);
console.log(`📊 Health check: http://localhost:${config.port}/health`);
console.log(`📖 API docs: http://localhost:${config.port}/api`);

export type App = typeof app;
