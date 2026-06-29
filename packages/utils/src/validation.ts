import { z } from "zod";

export const emailSchema = z.string().email("Invalid email address");
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const phoneSchema = z
  .string()
  .regex(/^\+?[\d\s-()]+$/, "Invalid phone number")
  .min(10, "Phone number must be at least 10 digits");

export const dateSchema = z.coerce.date();
export const uuidSchema = z.string().uuid("Invalid UUID");

export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

export const tenantSlugSchema = z
  .string()
  .min(3, "Slug must be at least 3 characters")
  .max(50, "Slug must be less than 50 characters")
  .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens");

export const patientIdSchema = z
  .string()
  .min(3, "Patient ID must be at least 3 characters")
  .max(20, "Patient ID must be less than 20 characters")
  .regex(/^[A-Z0-9-]+$/, "Patient ID can only contain uppercase letters, numbers, and hyphens");

export const bloodTypeSchema = z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);
export const genderSchema = z.enum(["MALE", "FEMALE", "OTHER"]);

export const timeSchema = z
  .string()
  .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)");

export const appointmentTypeSchema = z.enum([
  "CONSULTATION",
  "FOLLOW_UP",
  "PROCEDURE",
  "EMERGENCY",
  "SURGERY",
  "LAB_TEST",
  "IMAGING",
]);

export const appointmentStatusSchema = z.enum([
  "SCHEDULED",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);

export const recordTypeSchema = z.enum([
  "CONSULTATION",
  "PROCEDURE",
  "LAB_RESULT",
  "IMAGING",
  "PRESCRIPTION",
  "DISCHARGE_SUMMARY",
]);

export const invoiceStatusSchema = z.enum([
  "DRAFT",
  "PENDING",
  "PAID",
  "PARTIALLY_PAID",
  "OVERDUE",
  "CANCELLED",
]);

export const paymentMethodSchema = z.enum([
  "CASH",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "BANK_TRANSFER",
  "INSURANCE",
  "CHECK",
]);

export const employmentTypeSchema = z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "LOCUM"]);

export const roleSchema = z.enum([
  "SUPER_ADMIN",
  "ADMIN",
  "DOCTOR",
  "NURSE",
  "RECEPTIONIST",
  "BILLING",
  "STAFF",
]);
