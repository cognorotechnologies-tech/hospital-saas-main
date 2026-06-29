import { api } from "./api";
import type {
  Staff,
  CreateStaffDto,
  UpdateStaffDto,
  Department,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  Shift,
  CreateShiftDto,
  UpdateShiftDto,
} from "@hospital-saas/types";
import type { PaginatedResponse } from "@hospital-saas/types";

export const staffApi = {
  // Staff endpoints
  async getAll(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & { department?: string; isActive?: boolean }
  ): Promise<PaginatedResponse<Staff>> {
    return api.get<PaginatedResponse<Staff>>("/api/staff", params);
  },

  async getById(id: string): Promise<Staff> {
    return api.get<Staff>(`/api/staff/${id}`);
  },

  async getByUserId(userId: string): Promise<Staff> {
    return api.get<Staff>(`/api/staff/user/${userId}`);
  },

  async create(data: CreateStaffDto): Promise<Staff> {
    return api.post<Staff>("/api/staff", data);
  },

  async update(id: string, data: UpdateStaffDto): Promise<Staff> {
    return api.put<Staff>(`/api/staff/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return api.delete(`/api/staff/${id}`);
  },

  // Department endpoints
  async getDepartments(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & { isActive?: boolean }
  ): Promise<PaginatedResponse<Department>> {
    return api.get<PaginatedResponse<Department>>(
      "/api/staff/departments",
      params
    );
  },

  async getDepartmentById(id: string): Promise<Department> {
    return api.get<Department>(`/api/staff/departments/${id}`);
  },

  async createDepartment(data: CreateDepartmentDto): Promise<Department> {
    return api.post<Department>("/api/staff/departments", data);
  },

  async updateDepartment(
    id: string,
    data: UpdateDepartmentDto
  ): Promise<Department> {
    return api.put<Department>(`/api/staff/departments/${id}`, data);
  },

  async deleteDepartment(id: string): Promise<void> {
    return api.delete(`/api/staff/departments/${id}`);
  },

  // Shift endpoints
  async getShifts(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & { staffId?: string; date?: string }
  ): Promise<PaginatedResponse<Shift>> {
    return api.get<PaginatedResponse<Shift>>("/api/staff/shifts", params);
  },

  async getShiftById(id: string): Promise<Shift> {
    return api.get<Shift>(`/api/staff/shifts/${id}`);
  },

  async createShift(data: CreateShiftDto): Promise<Shift> {
    return api.post<Shift>("/api/staff/shifts", data);
  },

  async updateShift(id: string, data: UpdateShiftDto): Promise<Shift> {
    return api.put<Shift>(`/api/staff/shifts/${id}`, data);
  },

  async deleteShift(id: string): Promise<void> {
    return api.delete(`/api/staff/shifts/${id}`);
  },

  async getDoctors(
    params?: {
      page?: number;
      limit?: number;
    } & { department?: string }
  ): Promise<PaginatedResponse<Staff>> {
    return api.get<PaginatedResponse<Staff>>("/api/staff/doctors", params);
  },
};
