import { api } from "./api";
import type {
  MedicalRecord,
  CreateMedicalRecordDto,
  UpdateMedicalRecordDto,
  MedicalRecordFilters,
} from "@hospital-saas/types";
import type { PaginatedResponse } from "@hospital-saas/types";

export const medicalRecordApi = {
  async getAll(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & MedicalRecordFilters
  ): Promise<PaginatedResponse<MedicalRecord>> {
    return api.get<PaginatedResponse<MedicalRecord>>(
      "/api/medical-records",
      params
    );
  },

  async getById(id: string): Promise<MedicalRecord> {
    return api.get<MedicalRecord>(`/api/medical-records/${id}`);
  },

  async create(data: CreateMedicalRecordDto): Promise<MedicalRecord> {
    return api.post<MedicalRecord>("/api/medical-records", data);
  },

  async update(id: string, data: UpdateMedicalRecordDto): Promise<MedicalRecord> {
    return api.put<MedicalRecord>(`/api/medical-records/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return api.delete(`/api/medical-records/${id}`);
  },

  async getByPatient(patientId: string): Promise<MedicalRecord[]> {
    const response = await api.get<PaginatedResponse<MedicalRecord>>(
      "/api/medical-records",
      { patientId, limit: 100 }
    );
    return response.data;
  },

  async getByAppointment(appointmentId: string): Promise<MedicalRecord | null> {
    try {
      return await api.get<MedicalRecord>(
        `/api/medical-records/appointment/${appointmentId}`
      );
    } catch {
      return null;
    }
  },
};
