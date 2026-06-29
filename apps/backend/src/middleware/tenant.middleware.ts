import { Elysia } from "elysia";
import { TenantNotFoundError } from "@hospital-saas/utils";
import { prisma } from "../db";

export const tenantPlugin = (app: Elysia) =>
  app.derive(async ({ headers, set }) => {
    const tenantSlug = headers["x-tenant-slug"] || headers["tenant"];
    
    if (!tenantSlug) {
      return { tenantId: null };
    }
    
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });
    
    if (!tenant) {
      throw new TenantNotFoundError(tenantSlug);
    }
    
    if (!tenant.isActive) {
      throw new Error("Tenant is inactive");
    }
    
    return { tenantId: tenant.id, tenant };
  });

export const requireTenantPlugin = (app: Elysia) =>
  app.derive(({ tenantId }) => {
    if (!tenantId) {
      throw new Error("Tenant is required");
    }
    return {};
  });
