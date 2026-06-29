import { api } from "./api";
import type {
  Appointment,
  CreateAppointmentDto,
  UpdateAppointmentDto,
  AppointmentFilters,
  DoctorAvailability,
} from "@hospital-saas/types";
import type { PaginatedResponse } from "@hospital-saas/types";

export const appointmentApi = {
  async getAll(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & AppointmentFilters
  ): Promise<PaginatedResponse<Appointment>> {
    return api.get<PaginatedResponse<Appointment>>("/api/appointments", params);
  },

  async getById(id: string): Promise<Appointment> {
    return api.get<Appointment>(`/api/appointments/${id}`);
  },

  async create(data: CreateAppointmentDto): Promise<Appointment> {
    return api.post<Appointment>("/api/appointments", data);
  },

  async update(id: string, data: UpdateAppointmentDto): Promise<Appointment> {
    return api.put<Appointment>(`/api/appointments/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return api.delete(`/api/appointments/${id}`);
  },

  async checkAvailability(
    doctorId: string,
    date: string
  ): Promise<DoctorAvailability> {
    return api.get<DoctorAvailability>(
      `/api/appointments/check-availability/${doctorId}`,
      { date }
    );
  },

  async getTodayAppointments(): Promise<Appointment[]> {
    const today = new Date().toISOString().split("T")[0];
    const response = await api.get<PaginatedResponse<Appointment>>(
      "/api/appointments",
      {
        startDate: today,
        endDate: today,
        limit: 100,
      }
    );
    return response.data;
  },

  async getUpcomingAppointments(limit: number = 10): Promise<Appointment[]> {
    const today = new Date().toISOString().split("T")[0];
    const response = await api.get<PaginatedResponse<Appointment>>(
      "/api/appointments",
      {
        startDate: today,
        limit,
      }
    );
    return response.data;
  },
};
