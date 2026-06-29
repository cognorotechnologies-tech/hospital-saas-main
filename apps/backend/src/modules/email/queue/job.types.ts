import type { EmailTemplate, EmailStatus, EmailProvider } from "@hospital-saas/types";

export interface EmailJob {
  id: string;
  tenantId: string;
  to: string;
  subject: string;
  html: string;
  template: EmailTemplate;
  status: EmailStatus;
  errorMessage?: string;
  provider: EmailProvider;
  metadata: Record<string, any>;
  attempts: number;
  maxAttempts: number;
  scheduledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobOptions {
  maxAttempts?: number;
  scheduledAt?: Date;
  metadata?: Record<string, any>;
}

export interface QueueStats {
  pending: number;
  processing: number;
  sent: number;
  failed: number;
  cancelled: number;
}
