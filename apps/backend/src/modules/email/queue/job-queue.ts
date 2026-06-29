import { prisma } from "../../../db";
import type { EmailJob, JobOptions, QueueStats } from "./job.types";
import { EmailStatus, EmailTemplate } from "@hospital-saas/types";

export class EmailJobQueue {
  private isProcessing: boolean = false;
  private processingInterval: NodeJS.Timeout | null = null;

  async enqueue(
    tenantId: string,
    settingsId: string,
    to: string,
    subject: string,
    html: string,
    template: EmailTemplate,
    provider: string,
    options?: JobOptions
  ): Promise<string> {
    const emailLog = await prisma.emailLog.create({
      data: {
        tenantId,
        settingsId,
        to,
        subject,
        template,
        html,
        provider,
        status: EmailStatus.PENDING,
        attempts: 0,
        scheduledAt: options?.scheduledAt,
        metadata: JSON.stringify(options?.metadata || {}),
      },
    });

    return emailLog.id;
  }

  async dequeue(limit: number = 10): Promise<EmailJob[]> {
    const now = new Date();

    const emails = await prisma.emailLog.findMany({
      where: {
        status: EmailStatus.PENDING,
        OR: [
          { scheduledAt: null },
          { scheduledAt: { lte: now } },
        ],
      },
      orderBy: [
        { scheduledAt: "asc" },
        { createdAt: "asc" },
      ],
      take: limit,
    });

    if (emails.length === 0) {
      return [];
    }

    await prisma.emailLog.updateMany({
      where: {
        id: { in: emails.map((e) => e.id) },
      },
      data: {
        status: EmailStatus.SENT,
      },
    });

    return emails.map((email) => ({
      id: email.id,
      tenantId: email.tenantId,
      to: email.to,
      subject: email.subject,
      html: email.html,
      template: email.template as EmailTemplate,
      status: email.status as EmailStatus,
      errorMessage: email.errorMessage || undefined,
      provider: email.provider as any,
      metadata: JSON.parse(email.metadata),
      attempts: email.attempts,
      maxAttempts: 3,
      scheduledAt: email.scheduledAt || undefined,
      createdAt: email.createdAt,
      updatedAt: email.updatedAt,
    }));
  }

  async markAsCompleted(emailId: string, messageId?: string): Promise<void> {
    await prisma.emailLog.update({
      where: { id: emailId },
      data: {
        status: EmailStatus.SENT,
        sentAt: new Date(),
        metadata: messageId ? JSON.stringify({ messageId }) : undefined,
      },
    });
  }

  async markAsFailed(emailId: string, error: string): Promise<void> {
    await prisma.emailLog.update({
      where: { id: emailId },
      data: {
        status: EmailStatus.FAILED,
        errorMessage: error,
      },
    });
  }

  async incrementAttempt(emailId: string): Promise<void> {
    await prisma.emailLog.update({
      where: { id: emailId },
      data: {
        attempts: { increment: 1 },
        status: EmailStatus.PENDING,
      },
    });
  }

  async getStats(): Promise<QueueStats> {
    const [pending, sent, failed] = await Promise.all([
      prisma.emailLog.count({ where: { status: EmailStatus.PENDING } }),
      prisma.emailLog.count({ where: { status: EmailStatus.SENT } }),
      prisma.emailLog.count({ where: { status: EmailStatus.FAILED } }),
    ]);

    return {
      pending,
      processing: 0,
      sent,
      failed,
      cancelled: 0,
    };
  }

  async getFailedEmails(limit: number = 50): Promise<EmailJob[]> {
    const emails = await prisma.emailLog.findMany({
      where: {
        status: EmailStatus.FAILED,
        attempts: { lt: 3 },
      },
      orderBy: { updatedAt: "asc" },
      take: limit,
    });

    return emails.map((email) => ({
      id: email.id,
      tenantId: email.tenantId,
      to: email.to,
      subject: email.subject,
      html: email.html,
      template: email.template as EmailTemplate,
      status: email.status as EmailStatus,
      errorMessage: email.errorMessage || undefined,
      provider: email.provider as any,
      metadata: JSON.parse(email.metadata),
      attempts: email.attempts,
      maxAttempts: 3,
      scheduledAt: email.scheduledAt || undefined,
      createdAt: email.createdAt,
      updatedAt: email.updatedAt,
    }));
  }

  async retryFailedEmails(limit: number = 10): Promise<number> {
    const failedEmails = await this.getFailedEmails(limit);

    for (const email of failedEmails) {
      await this.incrementAttempt(email.id);
    }

    return failedEmails.length;
  }

  startProcessing(processCallback: (jobIds: string[]) => Promise<void>, intervalMs: number = 30000): void {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;

    this.processingInterval = setInterval(async () => {
      try {
        const jobs = await this.dequeue(10);
        if (jobs.length > 0) {
          await processCallback(jobs.map(j => j.id));
        }
      } catch (error) {
        console.error("Error processing email queue:", error);
      }
    }, intervalMs);
  }

  stopProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
    this.isProcessing = false;
  }

  isQueueProcessing(): boolean {
    return this.isProcessing;
  }
}

export const emailJobQueue = new EmailJobQueue();
