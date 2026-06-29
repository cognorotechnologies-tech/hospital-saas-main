import { t } from "elysia";

export const createAppointmentSchema = t.Object({
  patientId: t.String(),
  doctorId: t.String(),
  appointmentDate: t.String(),
  startTime: t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" }),
  endTime: t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" }),
  type: t.Union([
    t.Literal("CONSULTATION"),
    t.Literal("FOLLOW_UP"),
    t.Literal("PROCEDURE"),
    t.Literal("EMERGENCY"),
    t.Literal("SURGERY"),
    t.Literal("LAB_TEST"),
    t.Literal("IMAGING"),
  ]),
  reason: t.String({ minLength: 1 }),
  notes: t.Optional(t.String()),
  symptoms: t.Optional(t.Array(t.String())),
  isRecurring: t.Optional(t.Boolean()),
  recurringPattern: t.Optional(
    t.Union([t.Literal("DAILY"), t.Literal("WEEKLY"), t.Literal("BIWEEKLY"), t.Literal("MONTHLY")])
  ),
  recurringEndDate: t.Optional(t.String()),
});

export const updateAppointmentSchema = t.Partial(
  t.Object({
    patientId: t.String(),
    doctorId: t.String(),
    appointmentDate: t.String(),
    startTime: t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" }),
    endTime: t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" }),
    type: t.Union([
      t.Literal("CONSULTATION"),
      t.Literal("FOLLOW_UP"),
      t.Literal("PROCEDURE"),
      t.Literal("EMERGENCY"),
      t.Literal("SURGERY"),
      t.Literal("LAB_TEST"),
      t.Literal("IMAGING"),
    ]),
    status: t.Union([
      t.Literal("SCHEDULED"),
      t.Literal("CONFIRMED"),
      t.Literal("IN_PROGRESS"),
      t.Literal("COMPLETED"),
      t.Literal("CANCELLED"),
      t.Literal("NO_SHOW"),
    ]),
    reason: t.String({ minLength: 1 }),
    notes: t.Optional(t.String()),
    symptoms: t.Optional(t.Array(t.String())),
    diagnosis: t.Optional(t.String()),
    prescription: t.Optional(t.String()),
  })
);

export const paginationSchema = t.Object({
  page: t.Optional(t.Numeric({ minimum: 1 })),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
  sortBy: t.Optional(t.String()),
  sortOrder: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
});

export const appointmentFiltersSchema = t.Object({
  patientId: t.Optional(t.String()),
  doctorId: t.Optional(t.String()),
  startDate: t.Optional(t.String()),
  endDate: t.Optional(t.String()),
  status: t.Optional(
    t.Union([
      t.Literal("SCHEDULED"),
      t.Literal("CONFIRMED"),
      t.Literal("IN_PROGRESS"),
      t.Literal("COMPLETED"),
      t.Literal("CANCELLED"),
      t.Literal("NO_SHOW"),
    ])
  ),
  type: t.Optional(
    t.Union([
      t.Literal("CONSULTATION"),
      t.Literal("FOLLOW_UP"),
      t.Literal("PROCEDURE"),
      t.Literal("EMERGENCY"),
      t.Literal("SURGERY"),
      t.Literal("LAB_TEST"),
      t.Literal("IMAGING"),
    ])
  ),
});
