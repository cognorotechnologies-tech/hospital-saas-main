import { prisma } from "../../db";
import { NotFoundError, ValidationError } from "@hospital-saas/utils";
import { createEmailProvider } from "./providers";
import type { UpdateEmailSettingsDto, EmailSettings, TestEmailDto } from "@hospital-saas/types";

export class EmailSettingsService {
  async getSettings(tenantId: string): Promise<EmailSettings> {
    const settings = await prisma.emailSettings.findUnique({
      where: { tenantId },
    });

    if (!settings) {
      return this.createDefaultSettings(tenantId);
    }

    return {
      id: settings.id,
      tenantId: settings.tenantId,
      provider: settings.provider as any,
      smtpHost: settings.smtpHost || undefined,
      smtpPort: settings.smtpPort || undefined,
      smtpUser: settings.smtpUser || undefined,
      smtpPassword: settings.smtpPassword || undefined,
      smtpFrom: settings.smtpFrom || undefined,
      smtpFromName: settings.smtpFromName || undefined,
      resendApiKey: settings.resendApiKey || undefined,
      sendgridApiKey: settings.sendgridApiKey || undefined,
      enabled: settings.enabled,
      appointmentReminderEnabled: settings.appointmentReminderEnabled,
      appointmentReminderHours: settings.appointmentReminderHours,
      welcomeEmailEnabled: settings.welcomeEmailEnabled,
      invoiceEmailEnabled: settings.invoiceEmailEnabled,
      paymentConfirmationEnabled: settings.paymentConfirmationEnabled,
      customBranding: JSON.parse(settings.customBranding),
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
    };
  }

  async updateSettings(tenantId: string, data: UpdateEmailSettingsDto): Promise<EmailSettings> {
    const existingSettings = await prisma.emailSettings.findUnique({
      where: { tenantId },
    });

    const updateData: any = {};

    if (data.provider !== undefined) updateData.provider = data.provider;
    if (data.smtpHost !== undefined) updateData.smtpHost = data.smtpHost;
    if (data.smtpPort !== undefined) updateData.smtpPort = data.smtpPort;
    if (data.smtpUser !== undefined) updateData.smtpUser = data.smtpUser;
    if (data.smtpPassword !== undefined) updateData.smtpPassword = data.smtpPassword;
    if (data.smtpFrom !== undefined) updateData.smtpFrom = data.smtpFrom;
    if (data.smtpFromName !== undefined) updateData.smtpFromName = data.smtpFromName;
    if (data.resendApiKey !== undefined) updateData.resendApiKey = data.resendApiKey;
    if (data.sendgridApiKey !== undefined) updateData.sendgridApiKey = data.sendgridApiKey;
    if (data.enabled !== undefined) updateData.enabled = data.enabled;
    if (data.appointmentReminderEnabled !== undefined) updateData.appointmentReminderEnabled = data.appointmentReminderEnabled;
    if (data.appointmentReminderHours !== undefined) updateData.appointmentReminderHours = data.appointmentReminderHours;
    if (data.welcomeEmailEnabled !== undefined) updateData.welcomeEmailEnabled = data.welcomeEmailEnabled;
    if (data.invoiceEmailEnabled !== undefined) updateData.invoiceEmailEnabled = data.invoiceEmailEnabled;
    if (data.paymentConfirmationEnabled !== undefined) updateData.paymentConfirmationEnabled = data.paymentConfirmationEnabled;
    if (data.customBranding !== undefined) updateData.customBranding = JSON.stringify(data.customBranding);

    if (existingSettings) {
      const updated = await prisma.emailSettings.update({
        where: { tenantId },
        data: updateData,
      });

      return this.mapToEmailSettings(updated);
    } else {
      const created = await prisma.emailSettings.create({
        data: {
          tenantId,
          ...updateData,
        },
      });

      return this.mapToEmailSettings(created);
    }
  }

  async testConnection(tenantId: string): Promise<{ success: boolean; message: string }> {
    const settings = await this.getSettings(tenantId);

    try {
      const provider = createEmailProvider(settings.provider, {
        apiKey: settings.resendApiKey || settings.sendgridApiKey,
        host: settings.smtpHost,
        port: settings.smtpPort,
        user: settings.smtpUser,
        password: settings.smtpPassword,
        from: settings.smtpFrom,
        fromName: settings.smtpFromName,
      });

      const isConnected = await provider.testConnection();

      return {
        success: isConnected,
        message: isConnected ? "Connection successful" : "Connection failed",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Connection test failed",
      };
    }
  }

  private async createDefaultSettings(tenantId: string): Promise<EmailSettings> {
    const settings = await prisma.emailSettings.create({
      data: {
        tenantId,
        provider: "smtp",
        enabled: true,
        appointmentReminderEnabled: true,
        appointmentReminderHours: 24,
        welcomeEmailEnabled: true,
        invoiceEmailEnabled: true,
        paymentConfirmationEnabled: true,
        customBranding: "{}",
      },
    });

    return this.mapToEmailSettings(settings);
  }

  private mapToEmailSettings(settings: any): EmailSettings {
    return {
      id: settings.id,
      tenantId: settings.tenantId,
      provider: settings.provider,
      smtpHost: settings.smtpHost,
      smtpPort: settings.smtpPort,
      smtpUser: settings.smtpUser,
      smtpPassword: settings.smtpPassword,
      smtpFrom: settings.smtpFrom,
      smtpFromName: settings.smtpFromName,
      resendApiKey: settings.resendApiKey,
      sendgridApiKey: settings.sendgridApiKey,
      enabled: settings.enabled,
      appointmentReminderEnabled: settings.appointmentReminderEnabled,
      appointmentReminderHours: settings.appointmentReminderHours,
      welcomeEmailEnabled: settings.welcomeEmailEnabled,
      invoiceEmailEnabled: settings.invoiceEmailEnabled,
      paymentConfirmationEnabled: settings.paymentConfirmationEnabled,
      customBranding: JSON.parse(settings.customBranding),
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
    };
  }
}

export const emailSettingsService = new EmailSettingsService();
