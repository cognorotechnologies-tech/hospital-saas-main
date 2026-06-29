import { api } from "./api";
import type {
  AuditLog,
} from "@hospital-saas/types";
import type { PaginatedResponse } from "@hospital-saas/types";

interface TenantSettings {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  logo?: string;
  plan?: string;
}

interface DashboardStats {
  patients: {
    total: number;
    newThisMonth: number;
  };
  appointments: {
    totalToday: number;
    upcomingThisWeek: number;
    completedThisMonth: number;
  };
  revenue: {
    thisMonth: number;
    thisYear: number;
    pendingPayments: number;
  };
  staff: {
    total: number;
    activeToday: number;
  };
}

interface RecentActivity {
  id: string;
  type: "APPOINTMENT" | "PATIENT" | "INVOICE" | "MEDICAL_RECORD";
  title: string;
  description: string;
  timestamp: Date;
}

export const tenantApi = {
  async getSettings(): Promise<TenantSettings> {
    return api.get<TenantSettings>("/api/tenant/settings");
  },

  async updateSettings(data: TenantSettings): Promise<TenantSettings> {
    return api.put<TenantSettings>("/api/tenant/settings", data);
  },

  async getBillingSettings(): Promise<any> {
    return api.get<any>("/api/tenant/billing-settings");
  },

  async updateBillingSettings(data: any): Promise<any> {
    return api.put<any>("/api/tenant/billing-settings", data);
  },

  async getNotificationSettings(): Promise<any> {
    return api.get<any>("/api/tenant/notification-settings");
  },

  async updateNotificationSettings(data: any): Promise<any> {
    return api.put<any>("/api/tenant/notification-settings", data);
  },
};

export const dashboardApi = {
  async getStats(): Promise<DashboardStats> {
    return api.get<DashboardStats>("/api/dashboard/stats");
  },

  async getRecentActivity(limit: number = 10): Promise<RecentActivity[]> {
    return api.get<RecentActivity[]>(`/api/dashboard/recent-activity?limit=${limit}`);
  },

  async getAppointmentStats(): Promise<{
    today: number;
    week: number;
    month: number;
  }> {
    return api.get<{ today: number; week: number; month: number }>(
      "/api/dashboard/appointment-stats"
    );
  },

  async getPatientStats(): Promise<{
    total: number;
    newThisMonth: number;
    active: number;
  }> {
    return api.get<{ total: number; newThisMonth: number; active: number }>(
      "/api/dashboard/patient-stats"
    );
  },
};

export const auditApi = {
  async getLogs(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & { userId?: string; action?: string; entity?: string }
  ): Promise<PaginatedResponse<AuditLog>> {
    return api.get<PaginatedResponse<AuditLog>>("/api/audit-logs", params);
  },
};
