import { prisma } from "../../db";
import { NotFoundError } from "@hospital-saas/utils";
import { createPaginationResponse, calculateSkip, createSortObject } from "@hospital-saas/utils";
import type {
  MedicalRecord,
  CreateMedicalRecordDto,
  UpdateMedicalRecordDto,
  PaginatedResponse,
  PaginationParams,
  MedicalRecordFilters,
} from "@hospital-saas/types";

export class MedicalRecordService {
  async create(tenantId: string, data: CreateMedicalRecordDto): Promise<MedicalRecord> {
    const { vitals, diagnosis, symptoms, prescriptions, labResults, ...rest } = data;
    
    const medicalRecord = await prisma.medicalRecord.create({
      data: {
        tenantId,
        vitals: JSON.stringify(vitals || {}),
        diagnosis: JSON.stringify(diagnosis || []),
        symptoms: JSON.stringify(symptoms || []),
        prescriptions: JSON.stringify(prescriptions || []),
        labResults: JSON.stringify(labResults || []),
        ...rest,
      },
    });
    
    return this.transformMedicalRecord(medicalRecord);
  }
  
  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters: MedicalRecordFilters
  ): Promise<PaginatedResponse<MedicalRecord>> {
    const { page, limit, sortBy, sortOrder } = params;
    const skip = calculateSkip(page, limit);
    
    const where: any = { tenantId };
    
    if (filters.patientId) {
      where.patientId = filters.patientId;
    }
    
    if (filters.doctorId) {
      where.doctorId = filters.doctorId;
    }
    
    if (filters.startDate || filters.endDate) {
      where.recordDate = {};
      if (filters.startDate) {
        where.recordDate.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.recordDate.lte = new Date(filters.endDate);
      }
    }
    
    if (filters.recordType) {
      where.recordType = filters.recordType;
    }
    
    const [records, total] = await Promise.all([
      prisma.medicalRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: createSortObject(sortBy || "recordDate", sortOrder || "desc"),
        include: {
          patient: true,
          doctor: true,
          appointment: true,
        },
      }),
      prisma.medicalRecord.count({ where }),
    ]);
    
    return createPaginationResponse(
      records.map((r) => this.transformMedicalRecord(r)),
      total,
      params
    );
  }
  
  async findByPatient(tenantId: string, patientId: string): Promise<MedicalRecord[]> {
    const records = await prisma.medicalRecord.findMany({
      where: { tenantId, patientId },
      orderBy: { recordDate: "desc" },
      include: {
        doctor: true,
        appointment: true,
      },
    });
    
    return records.map((r) => this.transformMedicalRecord(r));
  }
  
  async findOne(tenantId: string, id: string): Promise<MedicalRecord> {
    const record = await prisma.medicalRecord.findFirst({
      where: { id, tenantId },
      include: {
        patient: true,
        doctor: true,
        appointment: true,
      },
    });
    
    if (!record) {
      throw new NotFoundError("Medical record");
    }
    
    return this.transformMedicalRecord(record);
  }
  
  async update(tenantId: string, id: string, data: UpdateMedicalRecordDto): Promise<MedicalRecord> {
    const { vitals, diagnosis, symptoms, prescriptions, labResults, ...rest } = data;
    
    const updateData: any = { ...rest };
    
    if (vitals !== undefined) {
      updateData.vitals = JSON.stringify(vitals);
    }
    
    if (diagnosis !== undefined) {
      updateData.diagnosis = JSON.stringify(diagnosis);
    }
    
    if (symptoms !== undefined) {
      updateData.symptoms = JSON.stringify(symptoms);
    }
    
    if (prescriptions !== undefined) {
      updateData.prescriptions = JSON.stringify(prescriptions);
    }
    
    if (labResults !== undefined) {
      updateData.labResults = JSON.stringify(labResults);
    }
    
    const record = await prisma.medicalRecord.update({
      where: { id, tenantId },
      data: updateData,
      include: {
        patient: true,
        doctor: true,
        appointment: true,
      },
    });
    
    return this.transformMedicalRecord(record);
  }
  
  async delete(tenantId: string, id: string): Promise<void> {
    await prisma.medicalRecord.delete({
      where: { id, tenantId },
    });
  }
  
  private transformMedicalRecord(record: any): MedicalRecord {
    return {
      id: record.id,
      tenantId: record.tenantId,
      patientId: record.patientId,
      appointmentId: record.appointmentId,
      doctorId: record.doctorId,
      recordDate: record.recordDate,
      recordType: record.recordType,
      subjective: record.subjective,
      objective: record.objective,
      assessment: record.assessment,
      plan: record.plan,
      vitals: JSON.parse(record.vitals || "{}"),
      diagnosis: JSON.parse(record.diagnosis || "[]"),
      symptoms: JSON.parse(record.symptoms || "[]"),
      prescriptions: JSON.parse(record.prescriptions || "[]"),
      labResults: JSON.parse(record.labResults || "[]"),
      notes: record.notes,
      attachments: JSON.parse(record.attachments || "[]"),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}

export const medicalRecordService = new MedicalRecordService();
