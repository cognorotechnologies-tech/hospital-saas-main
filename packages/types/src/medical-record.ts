export interface MedicalRecord {
  id: string;
  tenantId: string;
  patientId: string;
  appointmentId?: string;
  doctorId: string;
  recordDate: Date;
  recordType: "CONSULTATION" | "PROCEDURE" | "LAB_RESULT" | "IMAGING" | "PRESCRIPTION" | "DISCHARGE_SUMMARY";
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  vitals?: Vitals;
  diagnosis?: string[];
  symptoms?: string[];
  prescriptions?: Prescription[];
  labResults?: LabResult[];
  notes?: string;
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Vitals {
  temperature?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  bmi?: number;
}

export interface Prescription {
  medication: string;
  dosage: string;
  frequency: string;
  duration?: string;
  instructions?: string;
}

export interface LabResult {
  testName: string;
  result: string;
  unit?: string;
  referenceRange?: string;
  isAbnormal: boolean;
  notes?: string;
}

export interface CreateMedicalRecordDto {
  patientId: string;
  appointmentId?: string;
  doctorId: string;
  recordType: "CONSULTATION" | "PROCEDURE" | "LAB_RESULT" | "IMAGING" | "PRESCRIPTION" | "DISCHARGE_SUMMARY";
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  vitals?: Vitals;
  diagnosis?: string[];
  symptoms?: string[];
  prescriptions?: Prescription[];
  labResults?: LabResult[];
  notes?: string;
}

export interface UpdateMedicalRecordDto {
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  vitals?: Vitals;
  diagnosis?: string[];
  symptoms?: string[];
  prescriptions?: Prescription[];
  labResults?: LabResult[];
  notes?: string;
}

export interface MedicalRecordFilters {
  patientId?: string;
  doctorId?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  recordType?: "CONSULTATION" | "PROCEDURE" | "LAB_RESULT" | "IMAGING" | "PRESCRIPTION" | "DISCHARGE_SUMMARY";
}
