export enum EmailTemplate {
  APPOINTMENT_REMINDER = "APPOINTMENT_REMINDER",
  APPOINTMENT_CONFIRMATION = "APPOINTMENT_CONFIRMATION",
  APPOINTMENT_CANCELLATION = "APPOINTMENT_CANCELLATION",
  APPOINTMENT_RESCHEDULED = "APPOINTMENT_RESCHEDULED",
  PASSWORD_RESET = "PASSWORD_RESET",
  EMAIL_VERIFICATION = "EMAIL_VERIFICATION",
  WELCOME = "WELCOME",
  INVOICE = "INVOICE",
  PAYMENT_CONFIRMATION = "PAYMENT_CONFIRMATION",
  PAYMENT_FAILED = "PAYMENT_FAILED",
}

export enum EmailStatus {
  PENDING = "PENDING",
  SENT = "SENT",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
}

export enum EmailProvider {
  SMTP = "smtp",
  RESEND = "resend",
  SENDGRID = "sendgrid",
}

export interface EmailSettings {
  id: string;
  tenantId: string;
  provider: EmailProvider;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpFrom?: string;
  smtpFromName?: string;
  resendApiKey?: string;
  sendgridApiKey?: string;
  enabled: boolean;
  appointmentReminderEnabled: boolean;
  appointmentReminderHours: number;
  welcomeEmailEnabled: boolean;
  invoiceEmailEnabled: boolean;
  paymentConfirmationEnabled: boolean;
  customBranding: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailLog {
  id: string;
  tenantId: string;
  settingsId: string;
  to: string;
  subject: string;
  template: EmailTemplate;
  status: EmailStatus;
  errorMessage?: string;
  provider: EmailProvider;
  metadata: Record<string, any>;
  sentAt?: Date;
  attempts: number;
  scheduledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SendEmailDto {
  to: string;
  subject: string;
  template: EmailTemplate;
  metadata?: Record<string, any>;
  scheduledAt?: Date;
}

export interface UpdateEmailSettingsDto {
  provider?: EmailProvider;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpFrom?: string;
  smtpFromName?: string;
  resendApiKey?: string;
  sendgridApiKey?: string;
  enabled?: boolean;
  appointmentReminderEnabled?: boolean;
  appointmentReminderHours?: number;
  welcomeEmailEnabled?: boolean;
  invoiceEmailEnabled?: boolean;
  paymentConfirmationEnabled?: boolean;
  customBranding?: Record<string, any>;
}

export interface TestEmailDto {
  to: string;
  template?: EmailTemplate;
}

export interface EmailQueryDto {
  status?: EmailStatus;
  template?: EmailTemplate;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface AppointmentReminderData {
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  hospitalName: string;
  hospitalPhone?: string;
  hospitalAddress?: string;
}

export interface PasswordResetData {
  firstName: string;
  resetLink: string;
  expiryMinutes: number;
  hospitalName: string;
}

export interface EmailVerificationData {
  firstName: string;
  verificationLink: string;
  expiryHours: number;
  hospitalName: string;
}

export interface WelcomeEmailData {
  firstName: string;
  hospitalName: string;
  loginLink: string;
  supportEmail?: string;
}

export interface InvoiceData {
  patientName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: string;
  currency: string;
  paymentLink: string;
  hospitalName: string;
  items?: Array<{
    description: string;
    quantity: number;
    amount: string;
  }>;
}

export interface PaymentConfirmationData {
  patientName: string;
  invoiceNumber: string;
  paymentDate: string;
  amount: string;
  currency: string;
  hospitalName: string;
  receiptLink?: string;
}

export interface EmailTemplateData {
  [EmailTemplate.APPOINTMENT_REMINDER]: AppointmentReminderData;
  [EmailTemplate.APPOINTMENT_CONFIRMATION]: AppointmentReminderData;
  [EmailTemplate.APPOINTMENT_CANCELLATION]: AppointmentReminderData;
  [EmailTemplate.APPOINTMENT_RESCHEDULED]: AppointmentReminderData;
  [EmailTemplate.PASSWORD_RESET]: PasswordResetData;
  [EmailTemplate.EMAIL_VERIFICATION]: EmailVerificationData;
  [EmailTemplate.WELCOME]: WelcomeEmailData;
  [EmailTemplate.INVOICE]: InvoiceData;
  [EmailTemplate.PAYMENT_CONFIRMATION]: PaymentConfirmationData;
  [EmailTemplate.PAYMENT_FAILED]: InvoiceData;
}
