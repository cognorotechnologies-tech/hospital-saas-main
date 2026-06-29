import { Elysia, t } from "elysia";
import { staffService } from "./staff.service";
import {
  createStaffSchema,
  updateStaffSchema,
  createDepartmentSchema,
  updateDepartmentSchema,
  createShiftSchema,
  updateShiftSchema,
  paginationSchema,
} from "./staff.dto";
import { authPlugin } from "../../middleware/auth.middleware";

export const staffRoutes = new Elysia({ prefix: "/staff" })
  .use(authPlugin)
  .post(
    "/members",
    async ({ user, body, set }) => {
      const result = await staffService.createStaff(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createStaffSchema }
  )
  
  .get(
    "/members",
    async ({ user, query }) => {
      const result = await staffService.findAllStaff(user.tenantId, query);
      return { success: true, ...result };
    },
    { query: paginationSchema }
  )
  
  .get(
    "/members/:id",
    async ({ user, params }) => {
      const result = await staffService.findOneStaff(user.tenantId, params.id);
      return { success: true, data: result };
    }
  )
  
  .put(
    "/members/:id",
    async ({ user, params, body, set }) => {
      const result = await staffService.updateStaff(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updateStaffSchema }
  )
  
  .delete(
    "/members/:id",
    async ({ user, params }) => {
      await staffService.deleteStaff(user.tenantId, params.id);
      return { success: true, data: { message: "Staff member deleted successfully" } };
    }
  )
  
  .post(
    "/departments",
    async ({ user, body, set }) => {
      const result = await staffService.createDepartment(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createDepartmentSchema }
  )
  
  .get(
    "/departments",
    async ({ user }) => {
      const result = await staffService.findAllDepartments(user.tenantId);
      return { success: true, data: result };
    }
  )
  
  .put(
    "/departments/:id",
    async ({ user, params, body, set }) => {
      const result = await staffService.updateDepartment(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updateDepartmentSchema }
  )
  
  .delete(
    "/departments/:id",
    async ({ user, params }) => {
      await staffService.deleteDepartment(user.tenantId, params.id);
      return { success: true, data: { message: "Department deleted successfully" } };
    }
  )
  
  .post(
    "/shifts",
    async ({ user, body, set }) => {
      const result = await staffService.createShift(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createShiftSchema }
  )
  
  .get(
    "/shifts",
    async ({ user, query }) => {
      const result = await staffService.findAllShifts(user.tenantId, query.staffId);
      return { success: true, data: result };
    },
    { query: t.Object({ staffId: t.Optional(t.String()) }) }
  )
  
  .put(
    "/shifts/:id",
    async ({ user, params, body, set }) => {
      const result = await staffService.updateShift(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updateShiftSchema }
  )
  
  .delete(
    "/shifts/:id",
    async ({ user, params }) => {
      await staffService.deleteShift(user.tenantId, params.id);
      return { success: true, data: { message: "Shift deleted successfully" } };
    }
  );
