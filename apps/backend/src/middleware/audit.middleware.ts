import { Elysia } from "elysia";
import { prisma } from "../db";

export const auditPlugin = (app: Elysia) =>
  app.onAfterHandle(async ({ request, user, tenantId, set }) => {
    if (!user || !tenantId) return;
    
    const method = request.method;
    const path = new URL(request.url).pathname;
    
    const auditActions: Record<string, string> = {
      POST: "CREATE",
      PUT: "UPDATE",
      PATCH: "UPDATE",
      DELETE: "DELETE",
      GET: "READ",
    };
    
    const action = auditActions[method];
    if (!action) return;
    
    const entity = path.split("/")[2] || "unknown";
    
    try {
      await prisma.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action,
          entity,
          entityId: set.headers["x-resource-id"] as string || "",
          changes: set.status === 200 ? JSON.stringify({ status: "success" }) : undefined,
          ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || undefined,
          userAgent: request.headers.get("user-agent") || undefined,
        },
      });
    } catch (error) {
      console.error("Failed to create audit log:", error);
    }
  });
