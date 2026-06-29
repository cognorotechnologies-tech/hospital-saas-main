export interface Tenant {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone?: string;
  address?: string;
  logo?: string;
  plan: "FREE" | "BASIC" | "PROFESSIONAL" | "ENTERPRISE";
  maxUsers: number;
  maxPatients: number;
  isActive: boolean;
  settings: TenantSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantSettings {
  timezone: string;
  dateFormat: string;
  timeFormat: "12h" | "24h";
  currency: string;
  language: string;
  appointmentReminderEnabled: boolean;
  appointmentReminderHours: number;
  autoGenerateInvoice: boolean;
  invoicePrefix: string;
}

export interface CreateTenantDto {
  name: string;
  slug: string;
  email: string;
  phone?: string;
  address?: string;
  plan?: "FREE" | "BASIC" | "PROFESSIONAL" | "ENTERPRISE";
}

export interface UpdateTenantDto {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  logo?: string;
  settings?: Partial<TenantSettings>;
}
