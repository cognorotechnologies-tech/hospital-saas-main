import { createBaseTemplate, type BaseTemplateData } from "./base-template";
import type { EmailVerificationData } from "@hospital-saas/types";

export function generateEmailVerificationEmail(
  data: EmailVerificationData & BaseTemplateData
): { subject: string; html: string } {
  const { firstName, verificationLink, expiryHours, hospitalName } = data;

  const htmlContent = `
    <h2>Verify Your Email Address</h2>
    <p>Hi <strong>${firstName}</strong>,</p>
    <p>Thank you for registering with ${hospitalName}! To complete your account setup, please verify your email address.</p>

    <p style="text-align: center; margin: 30px 0;">
      <a href="${verificationLink}" class="button">Verify Email Address</a>
    </p>

    <p style="text-align: center;">or copy and paste this link into your browser:</p>
    <p style="text-align: center; word-break: break-all; color: #0891b2; font-size: 14px;">${verificationLink}</p>

    <div class="info-box">
      <p>⏰ <strong>Note:</strong></p>
      <p>This verification link will expire in <strong>${expiryHours} hours</strong>.</p>
      <p>If you did not create an account, you can safely ignore this email.</p>
    </div>

    <p>Once your email is verified, you'll have full access to all features of your account.</p>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      Having trouble? Contact our support team for assistance.
    </p>
  `;

  return {
    subject: `Verify Your Email - ${hospitalName}`,
    html: createBaseTemplate(htmlContent, data),
  };
}
