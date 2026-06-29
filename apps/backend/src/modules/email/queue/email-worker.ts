import { createEmailProvider } from "../providers";
import { EmailStatus } from "@hospital-saas/types";
import { prisma } from "../../../db";

export class EmailWorker {
  private isRunning: boolean = false;

  async processJob(jobId: string): Promise<void> {
    try {
      const emailLog = await prisma.emailLog.findUnique({
        where: { id: jobId },
      });

      if (!emailLog) {
        console.error(`Email log not found: ${jobId}`);
        return;
      }

      const settings = await prisma.emailSettings.findUnique({
        where: { id: emailLog.settingsId },
      });

      if (!settings || !settings.enabled) {
        await prisma.emailLog.update({
          where: { id: jobId },
          data: { status: EmailStatus.CANCELLED, errorMessage: "Email settings disabled" },
        });
        return;
      }

      const provider = createEmailProvider(emailLog.provider as any, {
        apiKey: settings.resendApiKey || settings.sendgridApiKey || undefined,
        host: settings.smtpHost || undefined,
        port: settings.smtpPort || undefined,
        user: settings.smtpUser || undefined,
        password: settings.smtpPassword || undefined,
        from: settings.smtpFrom || undefined,
        fromName: settings.smtpFromName || undefined,
      });

      const result = await provider.send({
        to: emailLog.to,
        subject: emailLog.subject,
        html: emailLog.html,
      });

      if (result.success) {
        await prisma.emailLog.update({
          where: { id: jobId },
          data: {
            status: EmailStatus.SENT,
            sentAt: new Date(),
            metadata: JSON.stringify({
              ...JSON.parse(emailLog.metadata),
              messageId: result.messageId,
            }),
          },
        });
        console.log(`✅ Email sent successfully: ${jobId} to ${emailLog.to}`);
      } else {
        throw new Error(result.error || "Failed to send email");
      }
    } catch (error: any) {
      console.error(`❌ Email processing failed: ${jobId}`, error);

      const emailLog = await prisma.emailLog.findUnique({
        where: { id: jobId },
      });

      const attempts = (emailLog?.attempts || 0) + 1;
      const maxAttempts = 3;
      const shouldRetry = attempts < maxAttempts;

      await prisma.emailLog.update({
        where: { id: jobId },
        data: {
          status: shouldRetry ? EmailStatus.PENDING : EmailStatus.FAILED,
          errorMessage: error.message,
          attempts,
        },
      });

      if (shouldRetry) {
        console.log(`🔄 Retrying email: ${jobId} (attempt ${attempts}/${maxAttempts})`);
      }
    }
  }

  async processJobs(jobIds: string[]): Promise<void> {
    if (this.isRunning) {
      console.log("⏳ Email worker is already processing jobs");
      return;
    }

    this.isRunning = true;
    console.log(`📧 Processing ${jobIds.length} email jobs...`);

    for (const jobId of jobIds) {
      try {
        await this.processJob(jobId);
      } catch (error) {
        console.error(`Error processing job ${jobId}:`, error);
      }
    }

    this.isRunning = false;
    console.log("✅ Batch processing complete");
  }

  isWorkerRunning(): boolean {
    return this.isRunning;
  }
}

export const emailWorker = new EmailWorker();
