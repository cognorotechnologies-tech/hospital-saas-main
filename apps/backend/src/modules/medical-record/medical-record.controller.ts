import { Elysia, t } from "elysia";
import { medicalRecordService } from "./medical-record.service";
import {
  createMedicalRecordSchema,
  updateMedicalRecordSchema,
  paginationSchema,
  medicalRecordFiltersSchema,
} from "./medical-record.dto";
import { authPlugin } from "../../middleware/auth.middleware";

export const medicalRecordRoutes = new Elysia({ prefix: "/medical-records" })
  .use(authPlugin)
  .post(
    "/",
    async ({ user, body, set }) => {
      const result = await medicalRecordService.create(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createMedicalRecordSchema }
  )
  
  .get(
    "/",
    async ({ user, query }) => {
      const { page, limit, sortBy, sortOrder, ...filters } = query;
      const result = await medicalRecordService.findAll(
        user.tenantId,
        { page, limit, sortBy, sortOrder },
        filters
      );
      return { success: true, ...result };
    },
    { query: t.Object({ ...paginationSchema.properties, ...medicalRecordFiltersSchema.properties }) }
  )
  
  .get(
    "/patient/:patientId",
    async ({ user, params }) => {
      const result = await medicalRecordService.findByPatient(user.tenantId, params.patientId);
      return { success: true, data: result };
    }
  )
  
  .get(
    "/:id",
    async ({ user, params }) => {
      const result = await medicalRecordService.findOne(user.tenantId, params.id);
      return { success: true, data: result };
    }
  )
  
  .put(
    "/:id",
    async ({ user, params, body, set }) => {
      const result = await medicalRecordService.update(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updateMedicalRecordSchema }
  )
  
  .delete(
    "/:id",
    async ({ user, params }) => {
      await medicalRecordService.delete(user.tenantId, params.id);
      return { success: true, data: { message: "Medical record deleted successfully" } };
    }
  );
