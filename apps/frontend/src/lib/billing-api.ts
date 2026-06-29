import { api } from "./api";
import type {
  Invoice,
  CreateInvoiceDto,
  UpdateInvoiceDto,
  Payment,
  CreatePaymentDto,
  Service,
  CreateServiceDto,
  UpdateServiceDto,
  BillingReport,
} from "@hospital-saas/types";
import type { PaginatedResponse } from "@hospital-saas/types";

export const billingApi = {
  // Invoice endpoints
  async getInvoices(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & { patientId?: string; status?: string }
  ): Promise<PaginatedResponse<Invoice>> {
    return api.get<PaginatedResponse<Invoice>>("/api/billing/invoices", params);
  },

  async getInvoiceById(id: string): Promise<Invoice> {
    return api.get<Invoice>(`/api/billing/invoices/${id}`);
  },

  async createInvoice(data: CreateInvoiceDto): Promise<Invoice> {
    return api.post<Invoice>("/api/billing/invoices", data);
  },

  async updateInvoice(id: string, data: UpdateInvoiceDto): Promise<Invoice> {
    return api.put<Invoice>(`/api/billing/invoices/${id}`, data);
  },

  async deleteInvoice(id: string): Promise<void> {
    return api.delete(`/api/billing/invoices/${id}`);
  },

  // Payment endpoints
  async getPayments(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & { invoiceId?: string }
  ): Promise<PaginatedResponse<Payment>> {
    return api.get<PaginatedResponse<Payment>>("/api/billing/payments", params);
  },

  async getPaymentById(id: string): Promise<Payment> {
    return api.get<Payment>(`/api/billing/payments/${id}`);
  },

  async createPayment(data: CreatePaymentDto): Promise<Payment> {
    return api.post<Payment>("/api/billing/payments", data);
  },

  // Service endpoints
  async getServices(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & { category?: string; isActive?: boolean }
  ): Promise<PaginatedResponse<Service>> {
    return api.get<PaginatedResponse<Service>>("/api/billing/services", params);
  },

  async getServiceById(id: string): Promise<Service> {
    return api.get<Service>(`/api/billing/services/${id}`);
  },

  async createService(data: CreateServiceDto): Promise<Service> {
    return api.post<Service>("/api/billing/services", data);
  },

  async updateService(id: string, data: UpdateServiceDto): Promise<Service> {
    return api.put<Service>(`/api/billing/services/${id}`, data);
  },

  async deleteService(id: string): Promise<void> {
    return api.delete(`/api/billing/services/${id}`);
  },

  // Dashboard/Report endpoints
  async getBillingReport(): Promise<BillingReport> {
    return api.get<BillingReport>("/api/billing/report");
  },

  async getRevenueByMonth(year: number): Promise<{ month: string; revenue: number }[]> {
    return api.get<{ month: string; revenue: number }[]>(
      "/api/billing/revenue-by-month",
      { year }
    );
  },

  async getRevenueByService(): Promise<{ service: string; revenue: number }[]> {
    return api.get<{ service: string; revenue: number }[]>(
      "/api/billing/revenue-by-service"
    );
  },

  async getPatientBillingHistory(patientId: string): Promise<Invoice[]> {
    const response = await api.get<PaginatedResponse<Invoice>>(
      "/api/billing/invoices",
      { patientId, limit: 100 }
    );
    return response.data;
  },
};
