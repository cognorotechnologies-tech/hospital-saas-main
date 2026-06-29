import { t } from "elysia";

export const vitalsSchema = t.Optional(
  t.Object({
    temperature: t.Optional(t.Number()),
    bloodPressureSystolic: t.Optional(t.Number()),
    bloodPressureDiastolic: t.Optional(t.Number()),
    heartRate: t.Optional(t.Number()),
    respiratoryRate: t.Optional(t.Number()),
    oxygenSaturation: t.Optional(t.Number()),
    weight: t.Optional(t.Number()),
    height: t.Optional(t.Number()),
    bmi: t.Optional(t.Number()),
  })
);

export const prescriptionSchema = t.Object({
  medication: t.String(),
  dosage: t.String(),
  frequency: t.String(),
  duration: t.Optional(t.String()),
  instructions: t.Optional(t.String()),
});

export const labResultSchema = t.Object({
  testName: t.String(),
  result: t.String(),
  unit: t.Optional(t.String()),
  referenceRange: t.Optional(t.String()),
  isAbnormal: t.Boolean(),
  notes: t.Optional(t.String()),
});

export const createMedicalRecordSchema = t.Object({
  patientId: t.String(),
  appointmentId: t.Optional(t.String()),
  doctorId: t.String(),
  recordType: t.Union([
    t.Literal("CONSULTATION"),
    t.Literal("PROCEDURE"),
    t.Literal("LAB_RESULT"),
    t.Literal("IMAGING"),
    t.Literal("PRESCRIPTION"),
    t.Literal("DISCHARGE_SUMMARY"),
  ]),
  subjective: t.Optional(t.String()),
  objective: t.Optional(t.String()),
  assessment: t.Optional(t.String()),
  plan: t.Optional(t.String()),
  vitals: vitalsSchema,
  diagnosis: t.Optional(t.Array(t.String())),
  symptoms: t.Optional(t.Array(t.String())),
  prescriptions: t.Optional(t.Array(prescriptionSchema)),
  labResults: t.Optional(t.Array(labResultSchema)),
  notes: t.Optional(t.String()),
});

export const updateMedicalRecordSchema = t.Partial(
  t.Object({
    subjective: t.Optional(t.String()),
    objective: t.Optional(t.String()),
    assessment: t.Optional(t.String()),
    plan: t.Optional(t.String()),
    vitals: vitalsSchema,
    diagnosis: t.Optional(t.Array(t.String())),
    symptoms: t.Optional(t.Array(t.String())),
    prescriptions: t.Optional(t.Array(prescriptionSchema)),
    labResults: t.Optional(t.Array(labResultSchema)),
    notes: t.Optional(t.String()),
  })
);

export const paginationSchema = t.Object({
  page: t.Optional(t.Numeric({ minimum: 1 })),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
  sortBy: t.Optional(t.String()),
  sortOrder: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
});

export const medicalRecordFiltersSchema = t.Object({
  patientId: t.Optional(t.String()),
  doctorId: t.Optional(t.String()),
  startDate: t.Optional(t.String()),
  endDate: t.Optional(t.String()),
  recordType: t.Optional(
    t.Union([
      t.Literal("CONSULTATION"),
      t.Literal("PROCEDURE"),
      t.Literal("LAB_RESULT"),
      t.Literal("IMAGING"),
      t.Literal("PRESCRIPTION"),
      t.Literal("DISCHARGE_SUMMARY"),
    ])
  ),
});
