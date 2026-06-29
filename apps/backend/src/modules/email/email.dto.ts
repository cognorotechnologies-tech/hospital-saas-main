import { t } from "elysia";
import { EmailTemplate, EmailStatus, EmailProvider } from "@hospital-saas/types";

export const updateEmailSettingsSchema = t.Object({
  provider: t.Optional(t.Enum(EmailProvider)),
  smtpHost: t.Optional(t.String()),
  smtpPort: t.Optional(t.Number()),
  smtpUser: t.Optional(t.String()),
  smtpPassword: t.Optional(t.String()),
  smtpFrom: t.Optional(t.String()),
  smtpFromName: t.Optional(t.String()),
  resendApiKey: t.Optional(t.String()),
  sendgridApiKey: t.Optional(t.String()),
  enabled: t.Optional(t.Boolean()),
  appointmentReminderEnabled: t.Optional(t.Boolean()),
  appointmentReminderHours: t.Optional(t.Number({ minimum: 1, maximum: 168 })),
  welcomeEmailEnabled: t.Optional(t.Boolean()),
  invoiceEmailEnabled: t.Optional(t.Boolean()),
  paymentConfirmationEnabled: t.Optional(t.Boolean()),
  customBranding: t.Optional(t.Record(t.String(), t.Any())),
});

export const testEmailSchema = t.Object({
  to: t.String({ format: "email" }),
  template: t.Optional(t.Enum(EmailTemplate)),
});

export const emailQuerySchema = t.Object({
  status: t.Optional(t.Enum(EmailStatus)),
  template: t.Optional(t.Enum(EmailTemplate)),
  startDate: t.Optional(t.Date()),
  endDate: t.Optional(t.Date()),
  page: t.Optional(t.Number({ minimum: 1, default: 1 })),
  limit: t.Optional(t.Number({ minimum: 1, maximum: 100, default: 20 })),
});

export type UpdateEmailSettingsBody = typeof updateEmailSettingsSchema.static;
export type TestEmailBody = typeof testEmailSchema.static;
export type EmailQuery = typeof emailQuerySchema.static;
