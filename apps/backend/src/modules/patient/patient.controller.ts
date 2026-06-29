import { Elysia, t } from "elysia";
import { patientService } from "./patient.service";
import { createPatientSchema, updatePatientSchema, paginationSchema, searchFiltersSchema } from "./patient.dto";
import { authPlugin } from "../../middleware/auth.middleware";

export const patientRoutes = new Elysia({ prefix: "/patients" })
  .use(authPlugin)
  .post(
    "/",
    async ({ user, body, set }) => {
      const result = await patientService.create(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createPatientSchema }
  )
  
  .get(
    "/",
    async ({ user, query }) => {
      const { page, limit, sortBy, sortOrder, ...filters } = query;
      const result = await patientService.findAll(
        user.tenantId,
        { page, limit, sortBy, sortOrder },
        filters
      );
      return { success: true, ...result };
    },
    { query: t.Object({ ...paginationSchema.properties, ...searchFiltersSchema.properties }) }
  )
  
  .get(
    "/:id",
    async ({ user, params }) => {
      const result = await patientService.findOne(user.tenantId, params.id);
      return { success: true, data: result };
    }
  )
  
  .get(
    "/patient-id/:patientId",
    async ({ user, params }) => {
      const result = await patientService.findByPatientId(user.tenantId, params.patientId);
      return { success: true, data: result };
    }
  )
  
  .put(
    "/:id",
    async ({ user, params, body, set }) => {
      const result = await patientService.update(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updatePatientSchema }
  )
  
  .delete(
    "/:id",
    async ({ user, params }) => {
      await patientService.delete(user.tenantId, params.id);
      return { success: true, data: { message: "Patient deleted successfully" } };
    }
  );
