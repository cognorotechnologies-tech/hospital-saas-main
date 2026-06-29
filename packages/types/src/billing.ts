export interface Invoice {
  id: string;
  tenantId: string;
  patientId: string;
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: "DRAFT" | "PENDING" | "PAID" | "PARTIALLY_PAID" | "OVERDUE" | "CANCELLED";
  items: InvoiceItem[];
  payments: Payment[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  serviceDate?: Date;
}

export interface Payment {
  id: string;
  invoiceId: string;
  tenantId: string;
  amount: number;
  paymentDate: Date;
  paymentMethod: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "BANK_TRANSFER" | "INSURANCE" | "CHECK";
  referenceNumber?: string;
  notes?: string;
  createdAt: Date;
}

export interface Service {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateInvoiceDto {
  patientId: string;
  invoiceDate?: Date | string;
  dueDate?: Date | string;
  items: Omit<InvoiceItem, "id" | "total">[];
  notes?: string;
}

export interface UpdateInvoiceDto {
  invoiceDate?: Date | string;
  dueDate?: Date | string;
  status?: "DRAFT" | "PENDING" | "PAID" | "PARTIALLY_PAID" | "OVERDUE" | "CANCELLED";
  items?: Omit<InvoiceItem, "id" | "total">[];
  notes?: string;
}

export interface CreatePaymentDto {
  invoiceId: string;
  amount: number;
  paymentDate?: Date | string;
  paymentMethod: "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "BANK_TRANSFER" | "INSURANCE" | "CHECK";
  referenceNumber?: string;
  notes?: string;
}

export interface CreateServiceDto {
  code: string;
  name: string;
  description?: string;
  category: string;
  price: number;
}

export interface UpdateServiceDto {
  code?: string;
  name?: string;
  description?: string;
  category?: string;
  price?: number;
  isActive?: boolean;
}

export interface BillingReport {
  totalRevenue: number;
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  averagePaymentTime: number;
}
