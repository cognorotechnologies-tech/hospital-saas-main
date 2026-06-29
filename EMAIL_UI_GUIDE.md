# Email Settings UI Guide

## Overview

The email notification system includes a complete UI for managing email settings directly from the application interface. Users can configure SMTP settings, choose email providers, customize branding, and monitor email logs without touching environment variables or code.

## Access

Navigate to: `/dashboard/settings`

Click on the **Email** tab to access email configuration.

## Features

### 1. Email Provider Selection

Choose from three email providers:

- **SMTP Server**: Configure your own SMTP server
- **Resend API**: Use Resend's email API (recommended for production)
- **SendGrid API**: Use SendGrid's email service

The UI dynamically shows configuration fields based on the selected provider.

### 2. SMTP Configuration

When SMTP is selected, configure:
- **SMTP Host**: The SMTP server address (e.g., `smtp.gmail.com`, `smtp.office365.com`)
- **SMTP Port**: Port number (default: 587 for TLS, 465 for SSL)
- **SMTP User**: Authentication username
- **SMTP Password**: Authentication password (masked in UI)
- **From Email**: Default sender email address
- **From Name**: Display name for emails

### 3. API Key Configuration

#### Resend
- **Resend API Key**: Your Resend API key
  - Get from: https://resend.com/api-keys
  - Free tier: 3000 emails/day

#### SendGrid
- **SendGrid API Key**: Your SendGrid API key
  - Get from: https://app.sendgrid.com/settings/api_keys
  - Free tier: 100 emails/day

### 4. Email Preferences

Toggle different email types on or off:

- **Enable Email Notifications**: Master toggle for all emails
- **Appointment Reminders**: Send reminders before appointments
  - Configure hours in advance (1-168 hours, default: 24)
- **Welcome Emails**: Send welcome emails to new users
- **Invoice Emails**: Send invoices to patients
- **Payment Confirmations**: Send payment confirmations

### 5. Email Branding

Customize the appearance of all sent emails:

- **Hospital Name**: Your organization name
- **Primary Color**: Brand color for email templates (with color picker)
- **Logo URL**: URL to your hospital logo
- **Address**: Physical address displayed in footer
- **Phone**: Contact phone number
- **Email**: Contact email address
- **Footer Text**: Custom footer message

### 6. Connection Testing

Test your email provider configuration:
1. Configure your settings
2. Click **Test Connection**
3. The system sends a test email to your configured address
4. Success/failure notification appears

### 7. Email Logs

View all email activity:
- Click **View Logs** to expand the logs section
- Shows:
  - Template type (e.g., APPOINTMENT_REMINDER)
  - Status badge (SENT=green, PENDING=yellow, FAILED=red)
  - Recipient email
  - Subject line
  - Timestamp
  - Error message (if failed)
- **Resend Failed Emails**: Click the send icon next to failed emails to retry

## Workflow

### Initial Setup

1. Select your email provider (SMTP, Resend, or SendGrid)
2. Configure required credentials:
   - For SMTP: Host, Port, User, Password, From Email
   - For API: API Key
3. Click **Test Connection** to verify configuration
4. Customize branding (optional but recommended)
5. Configure email preferences
6. Click **Save Changes**

### Daily Operations

- Monitor email logs regularly
- Review failed emails and resend if needed
- Adjust preferences as needed
- Update branding for holidays or special events

### Troubleshooting

#### Connection Test Failed

1. Verify credentials are correct
2. Check if SMTP server allows your IP
3. Verify API key is valid and not expired
4. Check network/firewall settings

#### Emails Not Being Sent

1. Verify **Enable Email Notifications** is checked
2. Check individual email type toggles
3. Review email logs for errors
4. Test connection again

#### High Failure Rate

1. Verify provider credentials haven't expired
2. Check provider rate limits
3. Review failed emails for patterns
4. Consider switching providers if issues persist

## Best Practices

### Security
- Never commit API keys or passwords to version control
- Use environment variables for default values only
- Rotate API keys regularly
- Use least privilege principle for SMTP accounts
- Enable TLS/SSL for SMTP connections

### Configuration
- Test all configuration changes with connection test
- Use dedicated transactional email services for production
- Configure proper SPF, DKIM, and DMARC records
- Set up bounce and complaint webhooks

### Branding
- Use a recognizable logo
- Keep primary color consistent with your brand
- Include complete contact information
- Add personalized footer text
- Test email appearance with test emails

### Monitoring
- Check email logs regularly (at least weekly)
- Set up alerts for high failure rates
- Review delivery reports from your email provider
- Monitor provider dashboard for issues

## SMTP Configuration Examples

### Gmail
```
Host: smtp.gmail.com
Port: 587
User: your-email@gmail.com
Password: App-specific password
From: your-email@gmail.com
```
Note: Requires "Less Secure App Access" or App Password

### Office 365
```
Host: smtp.office365.com
Port: 587
User: your-email@company.com
Password: Your password
From: your-email@company.com
```

### SendGrid
```
Host: smtp.sendgrid.net
Port: 587
User: apikey
Password: SG.xxxxxxxx
From: your-email@company.com
```

## FAQ

### Q: Can I use multiple providers?
A: No, you must select one provider per tenant. Switch providers by changing the selection and saving.

### Q: Will changing settings affect queued emails?
A: New settings apply to emails sent after the change. Queued emails use the settings at send time.

### Q: What happens if I disable all email types?
A: The system won't send any emails, but the API endpoints remain available. Enable at least one type to send emails.

### Q: Can I test emails before sending to patients?
A: Yes, use the "Test Connection" button. It sends a test email to your configured from address.

### Q: How do I resend a failed email?
A: In Email Logs, click the send icon next to any failed email. This queues it for retry.

### Q: Are my SMTP credentials secure?
A: SMTP passwords are masked in the UI and never logged in plain text. They're stored securely in the database.

## Support

For technical issues with the email settings UI:
1. Check the browser console for errors
2. Review email logs for error messages
3. Verify API is running and accessible
4. Check network connectivity to email provider

For help with email provider configuration, refer to:
- SMTP: Your email provider's documentation
- Resend: https://resend.com/docs
- SendGrid: https://docs.sendgrid.com/
