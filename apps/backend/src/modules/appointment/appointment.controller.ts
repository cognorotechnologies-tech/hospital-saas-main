import { Elysia, t } from "elysia";
import { appointmentService } from "./appointment.service";
import {
  createAppointmentSchema,
  updateAppointmentSchema,
  paginationSchema,
  appointmentFiltersSchema,
} from "./appointment.dto";
import { authPlugin } from "../../middleware/auth.middleware";

export const appointmentRoutes = new Elysia({ prefix: "/appointments" })
  .use(authPlugin)
  .post(
    "/",
    async ({ user, body, set }) => {
      const result = await appointmentService.create(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createAppointmentSchema }
  )
  
  .get(
    "/",
    async ({ user, query }) => {
      const { page, limit, sortBy, sortOrder, ...filters } = query;
      const result = await appointmentService.findAll(
        user.tenantId,
        { page, limit, sortBy, sortOrder },
        filters
      );
      return { success: true, ...result };
    },
    { query: t.Object({ ...paginationSchema.properties, ...appointmentFiltersSchema.properties }) }
  )
  
  .get(
    "/:id",
    async ({ user, params }) => {
      const result = await appointmentService.findOne(user.tenantId, params.id);
      return { success: true, data: result };
    }
  )
  
  .put(
    "/:id",
    async ({ user, params, body, set }) => {
      const result = await appointmentService.update(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updateAppointmentSchema }
  )
  
  .delete(
    "/:id",
    async ({ user, params }) => {
      await appointmentService.delete(user.tenantId, params.id);
      return { success: true, data: { message: "Appointment cancelled successfully" } };
    }
  )
  
  .get(
    "/check-availability/:doctorId",
    async ({ user, params, query }) => {
      const { date } = query;
      await appointmentService.checkAvailability(
        user.tenantId,
        params.doctorId,
        new Date(date),
        "00:00",
        "23:59"
      );
      return { success: true, data: { available: true } };
    },
    { query: t.Object({ date: t.String() }) }
  );
