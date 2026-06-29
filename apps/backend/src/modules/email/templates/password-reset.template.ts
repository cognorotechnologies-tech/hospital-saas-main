import { createBaseTemplate, type BaseTemplateData } from "./base-template";
import type { PasswordResetData } from "@hospital-saas/types";

export function generatePasswordResetEmail(
  data: PasswordResetData & BaseTemplateData
): { subject: string; html: string } {
  const { firstName, resetLink, expiryMinutes, hospitalName } = data;

  const htmlContent = `
    <h2>Reset Your Password</h2>
    <p>Hi <strong>${firstName}</strong>,</p>
    <p>We received a request to reset your password for your ${hospitalName} account.</p>

    <p style="text-align: center; margin: 30px 0;">
      <a href="${resetLink}" class="button">Reset Password</a>
    </p>

    <p style="text-align: center;">or copy and paste this link into your browser:</p>
    <p style="text-align: center; word-break: break-all; color: #0891b2; font-size: 14px;">${resetLink}</p>

    <div class="info-box">
      <p>⚠️ <strong>Important:</strong></p>
      <p>This link will expire in <strong>${expiryMinutes} minutes</strong>.</p>
      <p>If you did not request a password reset, please ignore this email and your password will remain unchanged.</p>
    </div>

    <p>If you're having trouble clicking the button, you can also paste the above link directly into your browser.</p>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      For your security, we recommend that you:
    </p>
    <ul style="font-size: 14px; color: #888;">
      <li>Use a strong, unique password</li>
      <li>Don't share your password with anyone</li>
      <li>Enable two-factor authentication if available</li>
    </ul>
  `;

  return {
    subject: `Reset Your Password - ${hospitalName}`,
    html: createBaseTemplate(htmlContent, data),
  };
}
