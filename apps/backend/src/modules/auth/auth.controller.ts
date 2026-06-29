import { Elysia, t } from "elysia";
import { authService } from "./auth.service";
import { registerDtoSchema, loginDtoSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from "./auth.dto";
import { authPlugin } from "../../middleware/auth.middleware";

export const authRoutes = new Elysia({ prefix: "/auth" })
  .post(
    "/register",
    async ({ body }) => {
      const result = await authService.register(body);
      return { success: true, data: result };
    },
    { body: registerDtoSchema }
  )
  
  .post(
    "/login",
    async ({ body }) => {
      const result = await authService.login(body);
      return { success: true, data: result };
    },
    { body: loginDtoSchema }
  )
  
  .use(authPlugin)
  .get(
    "/me",
    async ({ user }) => {
      const result = await authService.me(user.id);
      return { success: true, data: result };
    }
  )
  
  .post(
    "/change-password",
    async ({ user, body }) => {
      await authService.changePassword(user.id, body);
      return { success: true, data: { message: "Password changed successfully" } };
    },
    { body: changePasswordSchema }
  )
  
  .post(
    "/logout",
    async ({ user, headers, set }) => {
      const authHeader = headers["authorization"];
      const token = authHeader?.slice(7);

      if (token) {
        const { prisma } = await import("../../db");
        await prisma.session.deleteMany({ where: { token } });
      }

      return { success: true, data: { message: "Logged out successfully" } };
    }
  )

  .post(
    "/forgot-password",
    async ({ body }) => {
      await authService.forgotPassword(body.email, body.tenantSlug);
      return { success: true, data: { message: "Password reset email sent if user exists" } };
    },
    { body: forgotPasswordSchema }
  )

  .post(
    "/reset-password",
    async ({ body }) => {
      await authService.resetPassword(body.token, body.newPassword);
      return { success: true, data: { message: "Password reset successfully" } };
    },
    { body: resetPasswordSchema }
  )

  .post(
    "/verify-email",
    async ({ user, body }) => {
      await authService.verifyEmail(user.id, body.token);
      return { success: true, data: { message: "Email verified successfully" } };
    },
    { body: t.Object({ token: t.String() }) }
  )

  .post(
    "/resend-verification",
    async ({ user }) => {
      await authService.sendEmailVerification(user.id);
      return { success: true, data: { message: "Verification email sent" } };
    }
  );
