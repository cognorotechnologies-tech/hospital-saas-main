import { Resend } from "resend";
import type { IEmailProvider, EmailMessage, EmailResult, EmailProviderConfig } from "./email-provider.interface";
import { EmailProvider } from "@hospital-saas/types";

export class ResendProvider implements IEmailProvider {
  name = EmailProvider.RESEND as EmailProvider;
  private client: Resend;
  private config: EmailProviderConfig;

  constructor(config: EmailProviderConfig) {
    this.config = config;
    if (!config.apiKey) {
      throw new Error("Resend API key is required");
    }
    this.client = new Resend(config.apiKey);
  }

  async send(message: EmailMessage): Promise<EmailResult> {
    try {
      const fromEmail = message.from || this.config.from || "noreply@hospital-saas.com";
      const fromName = message.fromName || this.config.fromName || "Hospital Management";
      const from = fromName ? `${fromName} <${fromEmail}>` : fromEmail;

      const result = await this.client.emails.send({
        from,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });

      return {
        success: true,
        messageId: result.data?.id,
      };
    } catch (error: any) {
      console.error("Resend email error:", error);
      return {
        success: false,
        error: error.message || "Failed to send email via Resend",
      };
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.domains.list({ limit: 1 });
      return true;
    } catch (error) {
      console.error("Resend connection test failed:", error);
      return false;
    }
  }
}
