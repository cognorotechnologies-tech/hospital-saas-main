import { createBaseTemplate, type BaseTemplateData } from "./base-template";
import type { WelcomeEmailData } from "@hospital-saas/types";

export function generateWelcomeEmail(
  data: WelcomeEmailData & BaseTemplateData
): { subject: string; html: string } {
  const { firstName, hospitalName, loginLink, supportEmail } = data;

  const htmlContent = `
    <h2 style="color: #0891b2;">Welcome to ${hospitalName}! 👋</h2>
    <p>Hi <strong>${firstName}</strong>,</p>
    <p>We're excited to have you on board! Your account has been successfully created and is ready to use.</p>

    <p style="text-align: center; margin: 30px 0;">
      <a href="${loginLink}" class="button">Login to Your Account</a>
    </p>

    <h3 style="color: #1a1a1a; font-size: 18px; margin-top: 30px;">Getting Started</h3>
    <p>Here are some things you can do with your new account:</p>
    <ul style="color: #555555; line-height: 1.8;">
      <li>📋 Manage patient records and medical history</li>
      <li>📅 Schedule and track appointments</li>
      <li>💊 Handle billing and invoicing</li>
      <li>👨‍⚕️ Manage staff and departments</li>
      <li>📊 View reports and analytics</li>
    </ul>

    <div class="info-box">
      <p>💡 <strong>Tip:</strong> Complete your profile setup to personalize your experience.</p>
    </div>

    <p>If you have any questions or need assistance, our support team is here to help.</p>

    ${supportEmail ? `<p>✉️ Contact us at <strong><a href="mailto:${supportEmail}">${supportEmail}</a></strong></p>` : ''}

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      Thank you for choosing ${hospitalName}. We're committed to providing you with the best healthcare management experience.
    </p>
  `;

  return {
    subject: `Welcome to ${hospitalName}! 🎉`,
    html: createBaseTemplate(htmlContent, data),
  };
}
