import { t } from "elysia";

export const registerDtoSchema = t.Object({
  tenantName: t.String({ minLength: 2, maxLength: 100 }),
  tenantSlug: t.String({ minLength: 3, maxLength: 50, pattern: "^[a-z0-9-]+$" }),
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 8 }),
  firstName: t.String({ minLength: 1, maxLength: 50 }),
  lastName: t.String({ minLength: 1, maxLength: 50 }),
});

export const loginDtoSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String(),
  tenantSlug: t.Optional(t.String()),
});

export const changePasswordSchema = t.Object({
  currentPassword: t.String(),
  newPassword: t.String({ minLength: 8 }),
});

export const forgotPasswordSchema = t.Object({
  email: t.String({ format: "email" }),
  tenantSlug: t.Optional(t.String()),
});

export const resetPasswordSchema = t.Object({
  token: t.String(),
  newPassword: t.String({ minLength: 8 }),
});
