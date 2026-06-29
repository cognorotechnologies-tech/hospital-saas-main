import { Elysia } from "elysia";
import jwt from "jsonwebtoken";
import { UnauthorizedError, ForbiddenError } from "@hospital-saas/utils";
import { prisma } from "../db";
import type { User } from "@hospital-saas/types";

export const authPlugin = (app: Elysia) =>
  app.derive(async ({ headers, set }) => {
    const authHeader = headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedError("Missing or invalid authorization header");
    }

    const token = authHeader.slice(7);
    const secret = process.env.JWT_SECRET || "dev-secret-key";

    let payload: any;
    try {
      payload = jwt.verify(token, secret);
    } catch (e) {
      throw new UnauthorizedError("Invalid or expired token");
    }

    if (!payload || typeof payload !== "object") {
      throw new UnauthorizedError("Invalid or expired token");
    }

    const userId = payload.userId as string;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { tenant: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError("User not found or inactive");
    }

    if (!user.tenant.isActive) {
      throw new ForbiddenError("Tenant is inactive");
    }

    return {
      user: {
        id: user.id,
        tenantId: user.tenantId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        permissions: JSON.parse(user.permissions),
        isActive: user.isActive,
        emailVerified: user.emailVerified,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      } as User & { tenantId: string },
      tenantId: user.tenantId,
    };
  });
