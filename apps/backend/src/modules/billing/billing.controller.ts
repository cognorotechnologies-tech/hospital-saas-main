import { Elysia, t } from "elysia";
import { billingService } from "./billing.service";
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  createPaymentSchema,
  createServiceSchema,
  updateServiceSchema,
  paginationSchema,
} from "./billing.dto";
import { authPlugin } from "../../middleware/auth.middleware";

export const billingRoutes = new Elysia({ prefix: "/billing" })
  .use(authPlugin)
  .post(
    "/invoices",
    async ({ user, body, set }) => {
      const result = await billingService.createInvoice(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createInvoiceSchema }
  )
  
  .get(
    "/invoices",
    async ({ user, query }) => {
      const result = await billingService.findAllInvoices(user.tenantId, query);
      return { success: true, ...result };
    },
    { query: paginationSchema }
  )
  
  .get(
    "/invoices/:id",
    async ({ user, params }) => {
      const result = await billingService.findOneInvoice(user.tenantId, params.id);
      return { success: true, data: result };
    }
  )
  
  .put(
    "/invoices/:id",
    async ({ user, params, body, set }) => {
      const result = await billingService.updateInvoice(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updateInvoiceSchema }
  )
  
  .delete(
    "/invoices/:id",
    async ({ user, params }) => {
      await billingService.deleteInvoice(user.tenantId, params.id);
      return { success: true, data: { message: "Invoice deleted successfully" } };
    }
  )
  
  .post(
    "/payments",
    async ({ user, body, set }) => {
      const result = await billingService.createPayment(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createPaymentSchema }
  )
  
  .get(
    "/payments",
    async ({ user, query }) => {
      const result = await billingService.findAllPayments(user.tenantId, query);
      return { success: true, ...result };
    },
    { query: paginationSchema }
  )
  
  .post(
    "/services",
    async ({ user, body, set }) => {
      const result = await billingService.createService(user.tenantId, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: createServiceSchema }
  )
  
  .get(
    "/services",
    async ({ user }) => {
      const result = await billingService.findAllServices(user.tenantId);
      return { success: true, data: result };
    }
  )
  
  .put(
    "/services/:id",
    async ({ user, params, body, set }) => {
      const result = await billingService.updateService(user.tenantId, params.id, body);
      set.headers["x-resource-id"] = result.id;
      return { success: true, data: result };
    },
    { body: updateServiceSchema }
  )
  
  .delete(
    "/services/:id",
    async ({ user, params }) => {
      await billingService.deleteService(user.tenantId, params.id);
      return { success: true, data: { message: "Service deleted successfully" } };
    }
  )
  
  .get(
    "/report",
    async ({ user }) => {
      const result = await billingService.getReport(user.tenantId);
      return { success: true, data: result };
    }
  );
