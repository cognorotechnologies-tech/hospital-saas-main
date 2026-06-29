import { ResendProvider } from "./resend.provider";
import { SmtpProvider } from "./smtp.provider";
import type { IEmailProvider, EmailProviderConfig } from "./email-provider.interface";
import { EmailProvider } from "@hospital-saas/types";

export function createEmailProvider(providerType: EmailProvider, config: EmailProviderConfig): IEmailProvider {
  switch (providerType) {
    case EmailProvider.RESEND:
      return new ResendProvider(config);

    case EmailProvider.SMTP:
      return new SmtpProvider(config);

    case EmailProvider.SENDGRID:
      throw new Error("SendGrid provider not implemented yet. Please use Resend or SMTP.");

    default:
      throw new Error(`Unsupported email provider: ${providerType}`);
  }
}

export { ResendProvider, SmtpProvider };
export type { IEmailProvider, EmailMessage, EmailResult, EmailProviderConfig };
