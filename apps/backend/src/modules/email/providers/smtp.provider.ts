import nodemailer from "nodemailer";
import type { IEmailProvider, EmailMessage, EmailResult, EmailProviderConfig } from "./email-provider.interface";
import { EmailProvider } from "@hospital-saas/types";

export class SmtpProvider implements IEmailProvider {
  name = EmailProvider.SMTP as EmailProvider;
  private transporter: nodemailer.Transporter | null = null;
  private config: EmailProviderConfig;

  constructor(config: EmailProviderConfig) {
    this.config = config;
    this.initializeTransporter();
  }

  private initializeTransporter() {
    if (!this.config.host || !this.config.port) {
      throw new Error("SMTP host and port are required");
    }

    this.transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: this.config.port === 465,
      auth: this.config.user && this.config.password ? {
        user: this.config.user,
        pass: this.config.password,
      } : undefined,
    });
  }

  async send(message: EmailMessage): Promise<EmailResult> {
    if (!this.transporter) {
      return {
        success: false,
        error: "SMTP transporter not initialized",
      };
    }

    try {
      const fromEmail = message.from || this.config.from || "noreply@hospital-saas.com";
      const fromName = message.fromName || this.config.fromName || "Hospital Management";
      const from = fromName ? `${fromName} <${fromEmail}>` : fromEmail;

      const info = await this.transporter.sendMail({
        from,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error: any) {
      console.error("SMTP email error:", error);
      return {
        success: false,
        error: error.message || "Failed to send email via SMTP",
      };
    }
  }

  async testConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error("SMTP connection test failed:", error);
      return false;
    }
  }
}
