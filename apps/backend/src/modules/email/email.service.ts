import { prisma } from "../../db";
import { NotFoundError, ValidationError } from "@hospital-saas/utils";
import { emailJobQueue } from "./queue/job-queue";
import { emailWorker } from "./queue/email-worker";
import { emailSettingsService } from "./email-settings.service";
import {
  EmailTemplate,
  EmailStatus,
} from "@hospital-saas/types";
import type {
  SendEmailDto,
  EmailLog,
  EmailQueryDto,
  AppointmentReminderData,
  PasswordResetData,
  EmailVerificationData,
  WelcomeEmailData,
  InvoiceData,
  PaymentConfirmationData,
} from "@hospital-saas/types";
import * as templates from "./templates";

export class EmailService {
  constructor() {
    emailJobQueue.startProcessing(async (jobIds) => {
      await emailWorker.processJobs(jobIds);
    }, 30000);
  }

  async sendEmail(
    tenantId: string,
    to: string,
    template: EmailTemplate,
    data: any,
    options?: { scheduledAt?: Date; metadata?: Record<string, any> }
  ): Promise<string> {
    const settings = await emailSettingsService.getSettings(tenantId);

    if (!settings.enabled) {
      throw new ValidationError("Email notifications are disabled for this tenant");
    }

    const { subject, html } = this.generateTemplate(template, data, settings);

    const emailLogId = await emailJobQueue.enqueue(
      tenantId,
      settings.id,
      to,
      subject,
      html,
      template,
      settings.provider,
      {
        scheduledAt: options?.scheduledAt,
        metadata: options?.metadata,
      }
    );

    console.log(`📧 Email queued: ${emailLogId} (${template}) to ${to}`);
    return emailLogId;
  }

  async sendImmediate(
    tenantId: string,
    to: string,
    template: EmailTemplate,
    data: any,
    options?: { metadata?: Record<string, any> }
  ): Promise<void> {
    const settings = await emailSettingsService.getSettings(tenantId);

    if (!settings.enabled) {
      throw new ValidationError("Email notifications are disabled for this tenant");
    }

    const { subject, html } = this.generateTemplate(template, data, settings);

    await emailWorker.processJob(
      await emailJobQueue.enqueue(
        tenantId,
        settings.id,
        to,
        subject,
        html,
        template,
        settings.provider,
        { metadata: options?.metadata }
      )
    );
  }

  async sendAppointmentReminder(
    tenantId: string,
    to: string,
    data: AppointmentReminderData
  ): Promise<string> {
    return this.sendEmail(tenantId, to, EmailTemplate.APPOINTMENT_REMINDER, data);
  }

  async sendAppointmentConfirmation(
    tenantId: string,
    to: string,
    data: AppointmentReminderData
  ): Promise<string> {
    return this.sendEmail(tenantId, to, EmailTemplate.APPOINTMENT_CONFIRMATION, data);
  }

  async sendAppointmentCancellation(
    tenantId: string,
    to: string,
    data: AppointmentReminderData
  ): Promise<string> {
    return this.sendImmediate(tenantId, to, EmailTemplate.APPOINTMENT_CANCELLATION, data);
  }

  async sendPasswordReset(
    tenantId: string,
    to: string,
    data: PasswordResetData
  ): Promise<string> {
    return this.sendImmediate(tenantId, to, EmailTemplate.PASSWORD_RESET, data);
  }

  async sendEmailVerification(
    tenantId: string,
    to: string,
    data: EmailVerificationData
  ): Promise<string> {
    return this.sendImmediate(tenantId, to, EmailTemplate.EMAIL_VERIFICATION, data);
  }

  async sendWelcomeEmail(
    tenantId: string,
    to: string,
    data: WelcomeEmailData
  ): Promise<string> {
    return this.sendEmail(tenantId, to, EmailTemplate.WELCOME, data);
  }

  async sendInvoice(
    tenantId: string,
    to: string,
    data: InvoiceData
  ): Promise<string> {
    return this.sendEmail(tenantId, to, EmailTemplate.INVOICE, data);
  }

  async sendPaymentConfirmation(
    tenantId: string,
    to: string,
    data: PaymentConfirmationData
  ): Promise<string> {
    return this.sendEmail(tenantId, to, EmailTemplate.PAYMENT_CONFIRMATION, data);
  }

  async getEmailLogs(
    tenantId: string,
    query: EmailQueryDto
  ): Promise<{ logs: EmailLog[]; total: number; page: number; limit: number }> {
    const { status, template, startDate, endDate, page = 1, limit = 20 } = query;

    const where: any = { tenantId };

    if (status) where.status = status;
    if (template) where.template = template;
    if (startDate) where.createdAt = { ...where.createdAt, gte: startDate };
    if (endDate) where.createdAt = { ...where.createdAt, lte: endDate };

    const [total, logs] = await Promise.all([
      prisma.emailLog.count({ where }),
      prisma.emailLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      logs: logs.map((log) => ({
        id: log.id,
        tenantId: log.tenantId,
        settingsId: log.settingsId,
        to: log.to,
        subject: log.subject,
        template: log.template as EmailTemplate,
        status: log.status as EmailStatus,
        errorMessage: log.errorMessage || undefined,
        provider: log.provider as any,
        metadata: JSON.parse(log.metadata),
        sentAt: log.sentAt || undefined,
        attempts: log.attempts,
        scheduledAt: log.scheduledAt || undefined,
        createdAt: log.createdAt,
        updatedAt: log.updatedAt,
      })),
      total,
      page,
      limit,
    };
  }

  async resendEmail(tenantId: string, emailId: string): Promise<void> {
    const emailLog = await prisma.emailLog.findFirst({
      where: { id: emailId, tenantId },
    });

    if (!emailLog) {
      throw new NotFoundError("Email log not found");
    }

    if (emailLog.status !== EmailStatus.FAILED) {
      throw new ValidationError("Can only resend failed emails");
    }

    await prisma.emailLog.update({
      where: { id: emailId },
      data: {
        status: EmailStatus.PENDING,
        attempts: 0,
        errorMessage: null,
      },
    });
  }

  async getQueueStats(): Promise<{
    pending: number;
    processing: number;
    sent: number;
    failed: number;
  }> {
    const stats = await emailJobQueue.getStats();
    return stats;
  }

  private generateTemplate(
    template: EmailTemplate,
    data: any,
    settings: any
  ): { subject: string; html: string } {
    const baseData = {
      hospitalName: settings.customBranding?.hospitalName || "Hospital Management",
      hospitalLogo: settings.customBranding?.logo,
      hospitalAddress: settings.customBranding?.address,
      hospitalPhone: settings.customBranding?.phone,
      hospitalEmail: settings.customBranding?.email,
      primaryColor: settings.customBranding?.primaryColor,
      footerText: settings.customBranding?.footerText,
    };

    switch (template) {
      case EmailTemplate.APPOINTMENT_REMINDER:
        return templates.generateAppointmentReminderEmail({ ...data, ...baseData });

      case EmailTemplate.APPOINTMENT_CONFIRMATION:
        return templates.generateAppointmentConfirmationEmail({ ...data, ...baseData });

      case EmailTemplate.APPOINTMENT_CANCELLATION:
        return templates.generateAppointmentCancellationEmail({ ...data, ...baseData });

      case EmailTemplate.PASSWORD_RESET:
        return templates.generatePasswordResetEmail({ ...data, ...baseData });

      case EmailTemplate.EMAIL_VERIFICATION:
        return templates.generateEmailVerificationEmail({ ...data, ...baseData });

      case EmailTemplate.WELCOME:
        return templates.generateWelcomeEmail({ ...data, ...baseData });

      case EmailTemplate.INVOICE:
        return templates.generateInvoiceEmail({ ...data, ...baseData });

      case EmailTemplate.PAYMENT_CONFIRMATION:
        return templates.generatePaymentConfirmationEmail({ ...data, ...baseData });

      case EmailTemplate.PAYMENT_FAILED:
        return templates.generatePaymentFailedEmail({ ...data, ...baseData });

      case EmailTemplate.APPOINTMENT_RESCHEDULED:
        return templates.generateAppointmentConfirmationEmail({ ...data, ...baseData });

      default:
        throw new ValidationError(`Unknown email template: ${template}`);
    }
  }
}

export const emailService = new EmailService();
