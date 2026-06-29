import { prisma } from "../../db";
import { NotFoundError, ConflictError } from "@hospital-saas/utils";
import { calculateDuration, createPaginationResponse, calculateSkip, createSortObject } from "@hospital-saas/utils";
import { emailService } from "../email/email.service";
import type {
  Appointment,
  CreateAppointmentDto,
  UpdateAppointmentDto,
  PaginatedResponse,
  PaginationParams,
  AppointmentFilters,
} from "@hospital-saas/types";
import { EmailTemplate } from "@hospital-saas/types";

export class AppointmentService {
  async create(tenantId: string, data: CreateAppointmentDto): Promise<Appointment> {
    const { appointmentDate, startTime, endTime, symptoms, isRecurring, recurringEndDate, ...rest } = data;

    const duration = calculateDuration(startTime, endTime);

    await this.checkAvailability(tenantId, data.doctorId, new Date(appointmentDate), startTime, endTime);

    const appointments = await prisma.$transaction(async (tx) => {
      const appointment = await tx.appointment.create({
        data: {
          tenantId,
          appointmentDate: new Date(appointmentDate),
          startTime,
          endTime,
          duration,
          symptoms: JSON.stringify(symptoms || []),
          isRecurring: isRecurring || false,
          recurringEndDate: recurringEndDate ? new Date(recurringEndDate) : null,
          ...rest,
        },
      });

      if (isRecurring && recurringEndDate) {
        const appointments = [];
        let currentDate = new Date(appointmentDate);
        const pattern = data.recurringPattern || "WEEKLY";

        while (currentDate <= new Date(recurringEndDate)) {
          currentDate = this.addTimeToDate(currentDate, pattern);

          if (currentDate <= new Date(recurringEndDate)) {
            const recurringAppt = await tx.appointment.create({
              data: {
                tenantId,
                patientId: data.patientId,
                doctorId: data.doctorId,
                appointmentDate: currentDate,
                startTime,
                endTime,
                duration,
                type: data.type,
                reason: data.reason,
                notes: data.notes,
                symptoms: JSON.stringify(symptoms || []),
                isRecurring: false,
              },
            });
            appointments.push(recurringAppt);
          }
        }
        return [appointment, ...appointments];
      }

      return [appointment];
    });

    const transformedAppointment = this.transformAppointment(appointments[0]);

    try {
      const patient = await prisma.patient.findUnique({
        where: { id: data.patientId },
      });

      const doctor = await prisma.user.findUnique({
        where: { id: data.doctorId },
      });

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });

      if (patient?.email && tenant && doctor) {
        await emailService.sendAppointmentConfirmation(tenantId, patient.email, {
          patientName: `${patient.firstName} ${patient.lastName}`,
          doctorName: `${doctor.firstName} ${doctor.lastName}`,
          appointmentDate: new Date(appointmentDate).toLocaleDateString(),
          appointmentTime: `${startTime} - ${endTime}`,
          reason: data.reason,
          hospitalName: tenant.name,
        });
      }
    } catch (error) {
      console.error("Failed to send appointment confirmation email:", error);
    }

    return transformedAppointment;
  }
  
  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters: AppointmentFilters
  ): Promise<PaginatedResponse<Appointment>> {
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
      where.appointmentDate = {};
      if (filters.startDate) {
        where.appointmentDate.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.appointmentDate.lte = new Date(filters.endDate);
      }
    }
    
    if (filters.status) {
      where.status = filters.status;
    }
    
    if (filters.type) {
      where.type = filters.type;
    }
    
    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        skip,
        take: limit,
        orderBy: createSortObject(sortBy || "appointmentDate", sortOrder),
        include: {
          patient: true,
          doctor: true,
        },
      }),
      prisma.appointment.count({ where }),
    ]);
    
    return createPaginationResponse(
      appointments.map((a) => this.transformAppointment(a)),
      total,
      params
    );
  }
  
  async findOne(tenantId: string, id: string): Promise<Appointment> {
    const appointment = await prisma.appointment.findFirst({
      where: { id, tenantId },
      include: {
        patient: true,
        doctor: true,
      },
    });
    
    if (!appointment) {
      throw new NotFoundError("Appointment");
    }
    
    return this.transformAppointment(appointment);
  }
  
  async update(tenantId: string, id: string, data: UpdateAppointmentDto): Promise<Appointment> {
    const { appointmentDate, startTime, endTime, symptoms, ...rest } = data;
    
    const updateData: any = { ...rest };
    
    if (appointmentDate !== undefined) {
      updateData.appointmentDate = new Date(appointmentDate);
    }
    
    if (startTime !== undefined && endTime !== undefined) {
      updateData.startTime = startTime;
      updateData.endTime = endTime;
      updateData.duration = calculateDuration(startTime, endTime);
    }
    
    if (symptoms !== undefined) {
      updateData.symptoms = JSON.stringify(symptoms);
    }
    
    const appointment = await prisma.appointment.update({
      where: { id, tenantId },
      data: updateData,
      include: {
        patient: true,
        doctor: true,
      },
    });
    
    return this.transformAppointment(appointment);
  }
  
  async delete(tenantId: string, id: string): Promise<void> {
    const appointment = await prisma.appointment.findFirst({
      where: { id, tenantId },
      include: { patient: true, doctor: true },
    });

    if (!appointment) {
      throw new NotFoundError("Appointment");
    }

    await prisma.appointment.update({
      where: { id, tenantId },
      data: { status: "CANCELLED" },
    });

    try {
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });

      if (appointment.patient?.email && tenant && appointment.doctor) {
        await emailService.sendAppointmentCancellation(tenantId, appointment.patient.email, {
          patientName: `${appointment.patient.firstName} ${appointment.patient.lastName}`,
          doctorName: `${appointment.doctor.firstName} ${appointment.doctor.lastName}`,
          appointmentDate: new Date(appointment.appointmentDate).toLocaleDateString(),
          appointmentTime: `${appointment.startTime} - ${appointment.endTime}`,
          reason: appointment.reason,
          hospitalName: tenant.name,
        });
      }
    } catch (error) {
      console.error("Failed to send appointment cancellation email:", error);
    }
  }
  
  async checkAvailability(
    tenantId: string,
    doctorId: string,
    date: Date,
    startTime: string,
    endTime: string,
    excludeId?: string
  ): Promise<boolean> {
    const where: any = {
      tenantId,
      doctorId,
      appointmentDate: date,
      status: { notIn: ["CANCELLED", "NO_SHOW"] },
    };
    
    if (excludeId) {
      where.id = { not: excludeId };
    }
    
    const existingAppointments = await prisma.appointment.findMany({
      where,
    });
    
    for (const apt of existingAppointments) {
      if (this.isTimeOverlap(startTime, endTime, apt.startTime, apt.endTime)) {
        throw new ConflictError("Doctor is not available at this time");
      }
    }
    
    return true;
  }
  
  private isTimeOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    const s1 = this.timeToMinutes(start1);
    const e1 = this.timeToMinutes(end1);
    const s2 = this.timeToMinutes(start2);
    const e2 = this.timeToMinutes(end2);
    
    return s1 < e2 && e1 > s2;
  }
  
  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  }
  
  private addTimeToDate(date: Date, pattern: string): Date {
    const result = new Date(date);
    switch (pattern) {
      case "DAILY":
        result.setDate(result.getDate() + 1);
        break;
      case "WEEKLY":
        result.setDate(result.getDate() + 7);
        break;
      case "BIWEEKLY":
        result.setDate(result.getDate() + 14);
        break;
      case "MONTHLY":
        result.setMonth(result.getMonth() + 1);
        break;
    }
    return result;
  }
  
  private transformAppointment(appointment: any): Appointment {
    return {
      id: appointment.id,
      tenantId: appointment.tenantId,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      appointmentDate: appointment.appointmentDate,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      duration: appointment.duration,
      type: appointment.type,
      status: appointment.status,
      reason: appointment.reason,
      notes: appointment.notes,
      symptoms: JSON.parse(appointment.symptoms || "[]"),
      diagnosis: appointment.diagnosis,
      prescription: appointment.prescription,
      isRecurring: appointment.isRecurring,
      recurringPattern: appointment.recurringPattern,
      recurringEndDate: appointment.recurringEndDate,
      reminderSent: appointment.reminderSent,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    };
  }
}

export const appointmentService = new AppointmentService();
