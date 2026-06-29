import { api } from "./api";
import type {
  Patient,
  CreatePatientDto,
  UpdatePatientDto,
  PatientSearchFilters,
} from "@hospital-saas/types";
import type { PaginatedResponse } from "@hospital-saas/types";

export const patientApi = {
  async getAll(
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } & PatientSearchFilters
  ): Promise<PaginatedResponse<Patient>> {
    return api.get<PaginatedResponse<Patient>>("/api/patients", params);
  },

  async getById(id: string): Promise<Patient> {
    return api.get<Patient>(`/api/patients/${id}`);
  },

  async getByPatientId(patientId: string): Promise<Patient> {
    return api.get<Patient>(`/api/patients/patient-id/${patientId}`);
  },

  async create(data: CreatePatientDto): Promise<Patient> {
    return api.post<Patient>("/api/patients", data);
  },

  async update(id: string, data: UpdatePatientDto): Promise<Patient> {
    return api.put<Patient>(`/api/patients/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return api.delete(`/api/patients/${id}`);
  },

  async search(query: string): Promise<Patient[]> {
    const response = await api.get<PaginatedResponse<Patient>>("/api/patients", {
      search: query,
      limit: 10,
    });
    return response.data;
  },
};
