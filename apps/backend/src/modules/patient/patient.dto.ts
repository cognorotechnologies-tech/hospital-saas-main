import { t } from "elysia";

export const createPatientSchema = t.Object({
  firstName: t.String({ minLength: 1, maxLength: 50 }),
  lastName: t.String({ minLength: 1, maxLength: 50 }),
  dateOfBirth: t.String(),
  gender: t.Union([t.Literal("MALE"), t.Literal("FEMALE"), t.Literal("OTHER")]),
  bloodType: t.Optional(
    t.Union([
      t.Literal("A+"),
      t.Literal("A-"),
      t.Literal("B+"),
      t.Literal("B-"),
      t.Literal("AB+"),
      t.Literal("AB-"),
      t.Literal("O+"),
      t.Literal("O-"),
    ])
  ),
  email: t.Optional(t.String({ format: "email" })),
  phone: t.String({ minLength: 10 }),
  address: t.Optional(t.String()),
  city: t.Optional(t.String()),
  state: t.Optional(t.String()),
  zipCode: t.Optional(t.String()),
  country: t.Optional(t.String()),
  emergencyContactName: t.Optional(t.String()),
  emergencyContactPhone: t.Optional(t.String()),
  emergencyContactRelation: t.Optional(t.String()),
  insuranceProvider: t.Optional(t.String()),
  insurancePolicyNumber: t.Optional(t.String()),
  allergies: t.Optional(t.Array(t.String())),
  chronicConditions: t.Optional(t.Array(t.String())),
  notes: t.Optional(t.String()),
});

export const updatePatientSchema = t.Partial(createPatientSchema);

export const paginationSchema = t.Object({
  page: t.Optional(t.Numeric({ minimum: 1 })),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
  sortBy: t.Optional(t.String()),
  sortOrder: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
});

export const searchFiltersSchema = t.Object({
  search: t.Optional(t.String()),
  bloodType: t.Optional(
    t.Union([
      t.Literal("A+"),
      t.Literal("A-"),
      t.Literal("B+"),
      t.Literal("B-"),
      t.Literal("AB+"),
      t.Literal("AB-"),
      t.Literal("O+"),
      t.Literal("O-"),
    ])
  ),
  gender: t.Optional(t.Union([t.Literal("MALE"), t.Literal("FEMALE"), t.Literal("OTHER")])),
  isActive: t.Optional(t.Boolean()),
});
