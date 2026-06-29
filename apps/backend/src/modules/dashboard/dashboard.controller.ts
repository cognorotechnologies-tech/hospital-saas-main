import { Elysia, t } from "elysia";
import { dashboardService } from "./dashboard.service";
import { authPlugin } from "../../middleware/auth.middleware";

export const dashboardRoutes = new Elysia({ prefix: "/dashboard" })
  .use(authPlugin)
  .get(
    "/stats",
    async ({ user }) => {
      const result = await dashboardService.getStats(user.tenantId);
      return { success: true, data: result };
    }
  )
  
  .get(
    "/recent-activity",
    async ({ user, query }) => {
      const { limit = 10 } = query;
      const result = await dashboardService.getRecentActivity(user.tenantId, limit);
      return { success: true, data: result };
    },
    { query: t.Object({ limit: t.Optional(t.Numeric({ minimum: 1, maximum: 50 })) }) }
  )
  
  .get(
    "/appointments-by-day",
    async ({ user, query }) => {
      const { days = 7 } = query;
      const result = await dashboardService.getAppointmentsByDay(user.tenantId, days);
      return { success: true, data: result };
    },
    { query: t.Object({ days: t.Optional(t.Numeric({ minimum: 1, maximum: 30 })) }) }
  )
  
  .get(
    "/revenue-by-month",
    async ({ user, query }) => {
      const { months = 12 } = query;
      const result = await dashboardService.getRevenueByMonth(user.tenantId, months);
      return { success: true, data: result };
    },
    { query: t.Object({ months: t.Optional(t.Numeric({ minimum: 1, maximum: 24 })) }) }
  );
