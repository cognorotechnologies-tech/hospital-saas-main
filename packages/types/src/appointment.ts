export interface Appointment {
  id: string;
  tenantId: string;
  patientId: string;
  doctorId: string;
  appointmentDate: Date;
  startTime: string;
  endTime: string;
  duration: number;
  type: "CONSULTATION" | "FOLLOW_UP" | "PROCEDURE" | "EMERGENCY" | "SURGERY" | "LAB_TEST" | "IMAGING";
  status: "SCHEDULED" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  reason: string;
  notes?: string;
  symptoms?: string[];
  diagnosis?: string;
  prescription?: string;
  isRecurring: boolean;
  recurringPattern?: "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY";
  recurringEndDate?: Date;
  reminderSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAppointmentDto {
  patientId: string;
  doctorId: string;
  appointmentDate: Date | string;
  startTime: string;
  endTime: string;
  type: "CONSULTATION" | "FOLLOW_UP" | "PROCEDURE" | "EMERGENCY" | "SURGERY" | "LAB_TEST" | "IMAGING";
  reason: string;
  notes?: string;
  symptoms?: string[];
  isRecurring?: boolean;
  recurringPattern?: "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY";
  recurringEndDate?: Date | string;
}

export interface UpdateAppointmentDto {
  patientId?: string;
  doctorId?: string;
  appointmentDate?: Date | string;
  startTime?: string;
  endTime?: string;
  type?: "CONSULTATION" | "FOLLOW_UP" | "PROCEDURE" | "EMERGENCY" | "SURGERY" | "LAB_TEST" | "IMAGING";
  status?: "SCHEDULED" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  reason?: string;
  notes?: string;
  symptoms?: string[];
  diagnosis?: string;
  prescription?: string;
}

export interface AppointmentFilters {
  patientId?: string;
  doctorId?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  status?: "SCHEDULED" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  type?: "CONSULTATION" | "FOLLOW_UP" | "PROCEDURE" | "EMERGENCY" | "SURGERY" | "LAB_TEST" | "IMAGING";
}

export interface DoctorAvailability {
  doctorId: string;
  date: Date;
  availableSlots: string[];
}
