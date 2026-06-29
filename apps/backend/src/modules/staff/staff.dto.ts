import { t } from "elysia";

export const createStaffSchema = t.Object({
  userId: t.String(),
  department: t.String({ minLength: 1 }),
  specialization: t.Optional(t.String()),
  licenseNumber: t.Optional(t.String()),
  licenseExpiryDate: t.Optional(t.String()),
  qualifications: t.Optional(t.Array(t.String())),
  hireDate: t.String(),
  employmentType: t.Union([t.Literal("FULL_TIME"), t.Literal("PART_TIME"), t.Literal("CONTRACT"), t.Literal("LOCUM")]),
  hourlyRate: t.Optional(t.Numeric({ minimum: 0 })),
  salary: t.Optional(t.Numeric({ minimum: 0 })),
});

export const updateStaffSchema = t.Partial(
  t.Object({
    department: t.Optional(t.String({ minLength: 1 })),
    specialization: t.Optional(t.String()),
    licenseNumber: t.Optional(t.String()),
    licenseExpiryDate: t.Optional(t.String()),
    qualifications: t.Optional(t.Array(t.String())),
    terminationDate: t.Optional(t.String()),
    employmentType: t.Optional(
      t.Union([t.Literal("FULL_TIME"), t.Literal("PART_TIME"), t.Literal("CONTRACT"), t.Literal("LOCUM")])
    ),
    hourlyRate: t.Optional(t.Numeric({ minimum: 0 })),
    salary: t.Optional(t.Numeric({ minimum: 0 })),
    isActive: t.Optional(t.Boolean()),
  })
);

export const createDepartmentSchema = t.Object({
  name: t.String({ minLength: 1, maxLength: 100 }),
  code: t.String({ minLength: 1, maxLength: 20 }),
  description: t.Optional(t.String()),
  headOfDepartmentId: t.Optional(t.String()),
});

export const updateDepartmentSchema = t.Partial(
  t.Object({
    name: t.Optional(t.String({ minLength: 1, maxLength: 100 })),
    code: t.Optional(t.String({ minLength: 1, maxLength: 20 })),
    description: t.Optional(t.String()),
    headOfDepartmentId: t.Optional(t.String()),
    isActive: t.Optional(t.Boolean()),
  })
);

export const createShiftSchema = t.Object({
  staffId: t.String(),
  date: t.String(),
  startTime: t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" }),
  endTime: t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" }),
  breakDuration: t.Optional(t.Numeric({ minimum: 0 })),
  location: t.Optional(t.String()),
  notes: t.Optional(t.String()),
});

export const updateShiftSchema = t.Partial(
  t.Object({
    date: t.Optional(t.String()),
    startTime: t.Optional(t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" })),
    endTime: t.Optional(t.String({ pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$" })),
    breakDuration: t.Optional(t.Numeric({ minimum: 0 })),
    location: t.Optional(t.String()),
    notes: t.Optional(t.String()),
  })
);

export const paginationSchema = t.Object({
  page: t.Optional(t.Numeric({ minimum: 1 })),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
  sortBy: t.Optional(t.String()),
  sortOrder: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
});
