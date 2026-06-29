import { t } from "elysia";

export const invoiceItemSchema = t.Object({
  description: t.String(),
  quantity: t.Numeric({ minimum: 1 }),
  unitPrice: t.Numeric({ minimum: 0 }),
  serviceDate: t.Optional(t.String()),
});

export const createInvoiceSchema = t.Object({
  patientId: t.String(),
  invoiceDate: t.Optional(t.String()),
  dueDate: t.Optional(t.String()),
  items: t.Array(invoiceItemSchema),
  notes: t.Optional(t.String()),
});

export const updateInvoiceSchema = t.Partial(
  t.Object({
    invoiceDate: t.Optional(t.String()),
    dueDate: t.Optional(t.String()),
    status: t.Optional(
      t.Union([
        t.Literal("DRAFT"),
        t.Literal("PENDING"),
        t.Literal("PAID"),
        t.Literal("PARTIALLY_PAID"),
        t.Literal("OVERDUE"),
        t.Literal("CANCELLED"),
      ])
    ),
    items: t.Optional(t.Array(invoiceItemSchema)),
    notes: t.Optional(t.String()),
  })
);

export const createPaymentSchema = t.Object({
  invoiceId: t.String(),
  amount: t.Numeric({ minimum: 0 }),
  paymentDate: t.Optional(t.String()),
  paymentMethod: t.Union([
    t.Literal("CASH"),
    t.Literal("CREDIT_CARD"),
    t.Literal("DEBIT_CARD"),
    t.Literal("BANK_TRANSFER"),
    t.Literal("INSURANCE"),
    t.Literal("CHECK"),
  ]),
  referenceNumber: t.Optional(t.String()),
  notes: t.Optional(t.String()),
});

export const createServiceSchema = t.Object({
  code: t.String({ minLength: 1, maxLength: 20 }),
  name: t.String({ minLength: 1, maxLength: 100 }),
  description: t.Optional(t.String()),
  category: t.String({ minLength: 1 }),
  price: t.Numeric({ minimum: 0 }),
});

export const updateServiceSchema = t.Partial(
  t.Object({
    code: t.Optional(t.String({ minLength: 1, maxLength: 20 })),
    name: t.Optional(t.String({ minLength: 1, maxLength: 100 })),
    description: t.Optional(t.String()),
    category: t.Optional(t.String({ minLength: 1 })),
    price: t.Optional(t.Numeric({ minimum: 0 })),
    isActive: t.Optional(t.Boolean()),
  })
);

export const paginationSchema = t.Object({
  page: t.Optional(t.Numeric({ minimum: 1 })),
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
  sortBy: t.Optional(t.String()),
  sortOrder: t.Optional(t.Union([t.Literal("asc"), t.Literal("desc")])),
});
