# Email Notification System

## Overview

A comprehensive email notification system for the hospital management SaaS that supports multiple email providers, template-based emails, background job processing, and tenant-specific settings.

## Features

### Email Types
- **Appointment Reminders**: Automated reminders before scheduled appointments
- **Appointment Confirmations**: Confirmation emails when appointments are scheduled
- **Appointment Cancellations**: Notifications when appointments are cancelled
- **Password Reset**: Secure password reset emails with expiring tokens
- **Email Verification**: Email verification for new user registrations
- **Welcome Emails**: Welcome emails for new users
- **Invoice Notifications**: Invoice delivery to patients
- **Payment Confirmations**: Payment success notifications

### Email Providers
- **SMTP**: Full SMTP support via Nodemailer
- **Resend**: Modern email API with excellent deliverability
- **SendGrid**: Enterprise email service (interface ready)

### Background Processing
- SQLite-based job queue for email scheduling
- Automatic retry with exponential backoff (max 3 attempts)
- Configurable batch processing
- Failed email retry scheduler

## Architecture

### Database Schema

#### New Models

**EmailSettings**
```prisma
- id, tenantId
- provider (smtp|resend|sendgrid)
- smtpHost, smtpPort, smtpUser, smtpPassword
- smtpFrom, smtpFromName
- resendApiKey, sendgridApiKey
- enabled
- appointmentReminderEnabled, appointmentReminderHours
- welcomeEmailEnabled, invoiceEmailEnabled, paymentConfirmationEnabled
- customBranding (JSON)
```

**EmailLog**
```prisma
- id, tenantId, settingsId
- to, subject, html
- template, status (PENDING|SENT|FAILED|CANCELLED)
- errorMessage, provider
- metadata (JSON)
- sentAt, attempts
- scheduledAt
```

**PasswordResetToken**
```prisma
- id, userId, token
- expiresAt, used, createdAt
```

**EmailVerificationToken**
```prisma
- id, userId, token
- expiresAt, used, createdAt
```

### Module Structure

```
/src/modules/email/
├── email.service.ts           # Core email service
├── email-settings.service.ts  # Settings management
├── email.controller.ts        # API routes
├── email.dto.ts              # Validation schemas
├── scheduler.ts              # Cron jobs
├── providers/
│   ├── email-provider.interface.ts
│   ├── resend.provider.ts
│   ├── smtp.provider.ts
│   └── index.ts
└── templates/
    ├── base-template.ts
    ├── appointment-reminder.template.ts
    ├── password-reset.template.ts
    ├── email-verification.template.ts
    ├── welcome.template.ts
    ├── invoice.template.ts
    └── index.ts
```

## API Endpoints

### Email Settings

```typescript
GET    /api/email/settings      - Get email settings
PUT    /api/email/settings      - Update email settings
POST   /api/email/test          - Test email connection
GET    /api/email/stats         - Get queue statistics
```

### Email Logs

```typescript
GET    /api/email/logs          - Get email logs (paginated)
POST   /api/email/resend/:id    - Resend failed email
```

### Auth (Email Integration)

```typescript
POST   /api/auth/forgot-password       - Request password reset
POST   /api/auth/reset-password        - Reset password with token
POST   /api/auth/verify-email         - Verify email address
POST   /api/auth/resend-verification  - Resend verification email
```

## Configuration

### Environment Variables

```bash
# Email Configuration
EMAIL_PROVIDER="smtp"  # Options: smtp, resend, sendgrid

# SMTP Configuration
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="user@example.com"
SMTP_PASSWORD="password"
SMTP_FROM="noreply@hospital-saas.com"
SMTP_FROM_NAME="Hospital Management"

# Resend Configuration
RESEND_API_KEY="re_xxxxxxxxx"

# SendGrid Configuration
SENDGRID_API_KEY="SG.xxxxxxxx"
```

## Usage Examples

### Sending Emails Programmatically

```typescript
import { emailService } from "./modules/email/email.service";

// Send appointment reminder
await emailService.sendAppointmentReminder(tenantId, patientEmail, {
  patientName: "John Doe",
  doctorName: "Dr. Smith",
  appointmentDate: "2024-03-15",
  appointmentTime: "09:00 - 09:30",
  reason: "Annual checkup",
  hospitalName: "Demo Hospital",
});

// Send invoice
await emailService.sendInvoice(tenantId, patientEmail, {
  patientName: "John Doe",
  invoiceNumber: "INV-2024-000001",
  invoiceDate: "2024-03-01",
  dueDate: "2024-03-31",
  totalAmount: "150.00",
  currency: "USD",
  paymentLink: "https://app.hospital.com/invoices/xxx",
  hospitalName: "Demo Hospital",
  items: [...],
});
```

### Custom Email Templates

Templates use a base layout with hospital branding. Customize by updating tenant settings:

```typescript
await emailSettingsService.updateSettings(tenantId, {
  customBranding: {
    hospitalName: "My Hospital",
    logo: "https://example.com/logo.png",
    address: "123 Main St",
    phone: "+1-555-0100",
    email: "info@myhospital.com",
    primaryColor: "#0891b2",
    footerText: "Thank you for choosing My Hospital",
  },
});
```

## Background Jobs

### Queue Processing

The email queue runs automatically every 30 seconds, processing pending emails:

```typescript
// Queue starts automatically when emailService is imported
// To manually control:
import { emailJobQueue } from "./modules/email/queue/job-queue";

emailJobQueue.stopProcessing();
emailJobQueue.startProcessing(callback, intervalMs);
```

### Appointment Reminders

Appointment reminders are sent based on tenant settings:

```typescript
import { emailScheduler } from "./modules/email/scheduler";

// Starts automatically (runs every hour)
// Configurable reminder hours per tenant
```

### Failed Email Retries

Failed emails are automatically retried up to 3 times:

```typescript
// Retry scheduler runs every 5 minutes
// Only emails with attempts < 3 are retried
```

## Email Templates

### Template Structure

All templates extend a base template with:
- Hospital logo and branding
- Professional styling
- Responsive design
- Footer with contact information

### Available Templates

1. **Appointment Reminder**
   - Date, time, doctor, reason
   - Cancellation instructions

2. **Appointment Confirmation**
   - Confirmation details
   - Reminder notice

3. **Appointment Cancellation**
   - Cancellation notice
   - Rescheduling option

4. **Password Reset**
   - Secure reset link
   - Expiration time (1 hour)
   - Security tips

5. **Email Verification**
   - Verification link
   - Expiration time (24 hours)

6. **Welcome Email**
   - Account confirmation
   - Feature overview
   - Login link

7. **Invoice**
   - Invoice details
   - Itemized list
   - Payment link
   - Due date

8. **Payment Confirmation**
   - Payment success
   - Receipt link
   - Amount details

9. **Payment Failed**
   - Failure notice
   - Retry option
   - Common reasons

## Security Features

- **Password Reset Tokens**: Single-use, expire after 1 hour
- **Email Verification Tokens**: Expire after 24 hours
- **Rate Limiting**: Applied to all email-related endpoints
- **Secure Links**: HTTPS URLs for all email links
- **No Data Exposure**: No sensitive data in email logs

## Monitoring

### Queue Statistics

```typescript
const stats = await emailService.getQueueStats();
// Returns: { pending, processing, sent, failed }
```

### Email Logs

```typescript
const logs = await emailService.getEmailLogs(tenantId, {
  status: "FAILED",
  template: "APPOINTMENT_REMINDER",
  page: 1,
  limit: 20,
});
```

## Testing

### Test Email Connection

```typescript
const result = await emailSettingsService.testConnection(tenantId);
// Returns: { success: boolean, message: string }
```

### Send Test Email

```bash
POST /api/email/test
{
  "to": "test@example.com",
  "template": "WELCOME"
}
```

## Production Considerations

### Email Provider Recommendations

- **Development**: SMTP with Mailtrap or MailHog
- **Production**: Resend (best DX) or SendGrid (enterprise features)

### Scalability

- Current: SQLite-based queue (good for small deployments)
- Upgrade path: Redis/BullMQ for high-volume scenarios

### Deliverability

- Use SPF, DKIM, and DMARC records
- Configure proper bounce handling
- Monitor spam complaints
- Use dedicated IP for high volume

## Troubleshooting

### Emails Not Sending

1. Check email settings: `GET /api/email/settings`
2. Verify enabled status: `enabled: true`
3. Test connection: `POST /api/email/test`
4. Check logs: `GET /api/email/logs?status=FAILED`

### Queue Not Processing

1. Check queue stats: `GET /api/email/stats`
2. Verify queue processing is enabled
3. Check server logs for errors

### High Failure Rate

1. Verify provider credentials
2. Check rate limits
3. Review error messages in logs
4. Test email addresses are valid

## Future Enhancements

- Multi-language support
- Email template A/B testing
- Advanced scheduling (cron expressions)
- Bounce and complaint webhooks
- Email analytics and tracking
- Template versioning
- Email preview in UI
- Bulk email sending

## Support

For issues or questions, please refer to the main project documentation or contact the development team.
