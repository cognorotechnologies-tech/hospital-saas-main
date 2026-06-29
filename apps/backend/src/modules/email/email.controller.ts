import { Elysia, t } from "elysia";
import { emailService } from "./email.service";
import { emailSettingsService } from "./email-settings.service";
import { UnauthorizedError, ForbiddenError } from "@hospital-saas/utils";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import {
  updateEmailSettingsSchema,
  testEmailSchema,
  emailQuerySchema,
} from "./email.dto";

export const emailRoutes = new Elysia({ prefix: "/email" })
  .use(authMiddleware)
  .use(tenantMiddleware)

  .get("/settings", async ({ user, tenant }) => {
    if (!tenant) throw new ForbiddenError("Tenant context required");

    const settings = await emailSettingsService.getSettings(tenant.id);
    return { success: true, data: settings };
  })

  .put("/settings", async ({ body, user, tenant }) => {
    if (!tenant) throw new ForbiddenError("Tenant context required");

    const settings = await emailSettingsService.updateSettings(tenant.id, body);
    return { success: true, data: settings };
  }, { body: updateEmailSettingsSchema })

  .post("/test", async ({ body, user, tenant }) => {
    if (!tenant) throw new ForbiddenError("Tenant context required");

    const result = await emailSettingsService.testConnection(tenant.id);
    return { success: result.success, message: result.message };
  }, { body: testEmailSchema })

  .get("/logs", async ({ query, user, tenant }) => {
    if (!tenant) throw new ForbiddenError("Tenant context required");

    const result = await emailService.getEmailLogs(tenant.id, query);
    return { success: true, data: result };
  }, { query: emailQuerySchema })

  .post("/resend/:id", async ({ params, user, tenant }) => {
    if (!tenant) throw new ForbiddenError("Tenant context required");

    await emailService.resendEmail(tenant.id, params.id);
    return { success: true, message: "Email queued for resend" };
  })

  .get("/stats", async ({ user, tenant }) => {
    if (!tenant) throw new ForbiddenError("Tenant context required");

    const stats = await emailService.getQueueStats();
    return { success: true, data: stats };
  });
