import { prisma } from "../../db";
import { emailService } from "./email.service";
import { EmailTemplate, EmailStatus } from "@hospital-saas/types";

export class EmailScheduler {
  private appointmentReminderInterval: NodeJS.Timeout | null = null;
  private failedRetryInterval: NodeJS.Timeout | null = null;

  startAppointmentReminderScheduler(intervalMs: number = 60 * 60 * 1000): void {
    if (this.appointmentReminderInterval) {
      console.log("⏳ Appointment reminder scheduler already running");
      return;
    }

    console.log("📅 Starting appointment reminder scheduler...");

    this.appointmentReminderInterval = setInterval(async () => {
      await this.processAppointmentReminders();
    }, intervalMs);

    this.processAppointmentReminders();
  }

  async processAppointmentReminders(): Promise<void> {
    try {
      console.log("📧 Processing appointment reminders...");

      const settings = await prisma.emailSettings.findMany({
        where: { enabled: true, appointmentReminderEnabled: true },
      });

      for (const setting of settings) {
        const reminderHours = setting.appointmentReminderHours;
        const reminderTime = new Date(Date.now() + reminderHours * 60 * 60 * 1000);

        const appointments = await prisma.appointment.findMany({
          where: {
            tenantId: setting.tenantId,
            status: "SCHEDULED",
            reminderSent: false,
            appointmentDate: {
              gte: new Date(reminderTime.setMinutes(reminderTime.getMinutes() - 30)),
              lte: new Date(reminderTime.setMinutes(reminderTime.getMinutes() + 30)),
            },
          },
          include: {
            patient: true,
            doctor: true,
            tenant: true,
          },
          take: 50,
        });

        for (const appointment of appointments) {
          try {
            if (appointment.patient.email) {
              await emailService.sendAppointmentReminder(
                appointment.tenantId,
                appointment.patient.email,
                {
                  patientName: `${appointment.patient.firstName} ${appointment.patient.lastName}`,
                  doctorName: `${appointment.doctor.firstName} ${appointment.doctor.lastName}`,
                  appointmentDate: new Date(appointment.appointmentDate).toLocaleDateString(),
                  appointmentTime: `${appointment.startTime} - ${appointment.endTime}`,
                  reason: appointment.reason,
                  hospitalName: appointment.tenant.name,
                  hospitalPhone: appointment.tenant.phone || undefined,
                  hospitalAddress: appointment.tenant.address || undefined,
                }
              );

              await prisma.appointment.update({
                where: { id: appointment.id },
                data: { reminderSent: true },
              });

              console.log(`✅ Appointment reminder sent: ${appointment.id}`);
            }
          } catch (error) {
            console.error(`❌ Failed to send reminder for appointment ${appointment.id}:`, error);
          }
        }
      }

      console.log("✅ Appointment reminders processed");
    } catch (error) {
      console.error("❌ Error processing appointment reminders:", error);
    }
  }

  startFailedEmailRetryScheduler(intervalMs: number = 5 * 60 * 1000): void {
    if (this.failedRetryInterval) {
      console.log("⏳ Failed email retry scheduler already running");
      return;
    }

    console.log("🔄 Starting failed email retry scheduler...");

    this.failedRetryInterval = setInterval(async () => {
      await this.retryFailedEmails();
    }, intervalMs);

    this.retryFailedEmails();
  }

  async retryFailedEmails(): Promise<void> {
    try {
      console.log("🔄 Retrying failed emails...");

      const failedEmails = await prisma.emailLog.findMany({
        where: {
          status: EmailStatus.FAILED,
          attempts: { lt: 3 },
          updatedAt: {
            gte: new Date(Date.now() - 5 * 60 * 1000),
          },
        },
        take: 20,
      });

      for (const email of failedEmails) {
        await prisma.emailLog.update({
          where: { id: email.id },
          data: {
            status: EmailStatus.PENDING,
            attempts: email.attempts + 1,
            errorMessage: null,
          },
        });

        console.log(`🔄 Retrying email: ${email.id}`);
      }

      console.log(`✅ Queued ${failedEmails.length} failed emails for retry`);
    } catch (error) {
      console.error("❌ Error retrying failed emails:", error);
    }
  }

  stop(): void {
    if (this.appointmentReminderInterval) {
      clearInterval(this.appointmentReminderInterval);
      this.appointmentReminderInterval = null;
    }

    if (this.failedRetryInterval) {
      clearInterval(this.failedRetryInterval);
      this.failedRetryInterval = null;
    }

    console.log("⏹️ Email schedulers stopped");
  }
}

export const emailScheduler = new EmailScheduler();
