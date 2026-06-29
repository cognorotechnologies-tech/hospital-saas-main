import type { EmailProvider } from "@hospital-saas/types";

export interface EmailMessage {
  to: string;
  from?: string;
  fromName?: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface IEmailProvider {
  name: EmailProvider;
  send(message: EmailMessage): Promise<EmailResult>;
  testConnection(): Promise<boolean>;
}

export interface EmailProviderConfig {
  apiKey?: string;
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  from?: string;
  fromName?: string;
}
