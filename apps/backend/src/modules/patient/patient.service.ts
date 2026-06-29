import { prisma } from "../../db";
import { NotFoundError, ConflictError } from "@hospital-saas/utils";
import type {
  Patient,
  CreatePatientDto,
  UpdatePatientDto,
  PaginatedResponse,
  PaginationParams,
  PatientSearchFilters,
} from "@hospital-saas/types";
import { calculateSkip, createPaginationResponse, createSortObject } from "@hospital-saas/utils";

export class PatientService {
  async create(tenantId: string, data: CreatePatientDto): Promise<Patient> {
    const { dateOfBirth, ...rest } = data;
    
    const existingPatient = await prisma.patient.findFirst({
      where: {
        tenantId,
        OR: [
          { phone: rest.phone },
          ...(rest.email ? [{ email: rest.email }] : []),
        ],
      },
    });
    
    if (existingPatient) {
      throw new ConflictError("Patient with this phone or email already exists");
    }
    
    const patientId = await this.generatePatientId(tenantId);
    
    const patient = await prisma.patient.create({
      data: {
        tenantId,
        patientId,
        dateOfBirth: new Date(dateOfBirth),
        ...rest,
        allergies: JSON.stringify(data.allergies || []),
        chronicConditions: JSON.stringify(data.chronicConditions || []),
      },
    });
    
    return this.transformPatient(patient);
  }
  
  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters: PatientSearchFilters
  ): Promise<PaginatedResponse<Patient>> {
    const { page, limit, sortBy, sortOrder } = params;
    const skip = calculateSkip(page, limit);
    
    const where: any = { tenantId, isActive: true };
    
    if (filters.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: "insensitive" } },
        { lastName: { contains: filters.search, mode: "insensitive" } },
        { patientId: { contains: filters.search, mode: "insensitive" } },
        { email: { contains: filters.search, mode: "insensitive" } },
        { phone: { contains: filters.search, mode: "insensitive" } },
      ];
    }
    
    if (filters.bloodType) {
      where.bloodType = filters.bloodType;
    }
    
    if (filters.gender) {
      where.gender = filters.gender;
    }
    
    const [patients, total] = await Promise.all([
      prisma.patient.findMany({
        where,
        skip,
        take: limit,
        orderBy: createSortObject(sortBy, sortOrder),
      }),
      prisma.patient.count({ where }),
    ]);
    
    return createPaginationResponse(
      patients.map((p) => this.transformPatient(p)),
      total,
      params
    );
  }
  
  async findOne(tenantId: string, id: string): Promise<Patient> {
    const patient = await prisma.patient.findFirst({
      where: { id, tenantId },
    });
    
    if (!patient) {
      throw new NotFoundError("Patient");
    }
    
    return this.transformPatient(patient);
  }
  
  async findByPatientId(tenantId: string, patientId: string): Promise<Patient> {
    const patient = await prisma.patient.findFirst({
      where: { patientId, tenantId },
    });
    
    if (!patient) {
      throw new NotFoundError("Patient");
    }
    
    return this.transformPatient(patient);
  }
  
  async update(tenantId: string, id: string, data: UpdatePatientDto): Promise<Patient> {
    const { dateOfBirth, allergies, chronicConditions, ...rest } = data;
    
    const updateData: any = { ...rest };
    
    if (dateOfBirth !== undefined) {
      updateData.dateOfBirth = new Date(dateOfBirth);
    }
    
    if (allergies !== undefined) {
      updateData.allergies = JSON.stringify(allergies);
    }
    
    if (chronicConditions !== undefined) {
      updateData.chronicConditions = JSON.stringify(chronicConditions);
    }
    
    const patient = await prisma.patient.update({
      where: { id, tenantId },
      data: updateData,
    });
    
    return this.transformPatient(patient);
  }
  
  async delete(tenantId: string, id: string): Promise<void> {
    await prisma.patient.update({
      where: { id, tenantId },
      data: { isActive: false },
    });
  }
  
  private async generatePatientId(tenantId: string): Promise<string> {
    const count = await prisma.patient.count({
      where: { tenantId },
    });
    
    const year = new Date().getFullYear().toString().slice(-2);
    const number = (count + 1).toString().padStart(6, "0");
    
    return `PTN-${year}-${number}`;
  }
  
  private transformPatient(patient: any): Patient {
    return {
      id: patient.id,
      tenantId: patient.tenantId,
      patientId: patient.patientId,
      firstName: patient.firstName,
      lastName: patient.lastName,
      dateOfBirth: patient.dateOfBirth,
      gender: patient.gender,
      bloodType: patient.bloodType,
      email: patient.email,
      phone: patient.phone,
      address: patient.address,
      city: patient.city,
      state: patient.state,
      zipCode: patient.zipCode,
      country: patient.country,
      emergencyContactName: patient.emergencyContactName,
      emergencyContactPhone: patient.emergencyContactPhone,
      emergencyContactRelation: patient.emergencyContactRelation,
      insuranceProvider: patient.insuranceProvider,
      insurancePolicyNumber: patient.insurancePolicyNumber,
      allergies: JSON.parse(patient.allergies || "[]"),
      chronicConditions: JSON.parse(patient.chronicConditions || "[]"),
      notes: patient.notes,
      isActive: patient.isActive,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
    };
  }
}

export const patientService = new PatientService();
