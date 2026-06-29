export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, any>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  changes?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ADMIN = "ADMIN",
  DOCTOR = "DOCTOR",
  NURSE = "NURSE",
  RECEPTIONIST = "RECEPTIONIST",
  BILLING = "BILLING",
  STAFF = "STAFF",
}

export enum Permission {
  PATIENT_READ = "patient:read",
  PATIENT_WRITE = "patient:write",
  PATIENT_DELETE = "patient:delete",
  APPOINTMENT_READ = "appointment:read",
  APPOINTMENT_WRITE = "appointment:write",
  APPOINTMENT_DELETE = "appointment:delete",
  MEDICAL_RECORD_READ = "medical_record:read",
  MEDICAL_RECORD_WRITE = "medical_record:write",
  BILLING_READ = "billing:read",
  BILLING_WRITE = "billing:write",
  STAFF_READ = "staff:read",
  STAFF_WRITE = "staff:write",
  STAFF_DELETE = "staff:delete",
  REPORTS_READ = "reports:read",
  SETTINGS_WRITE = "settings:write",
}
