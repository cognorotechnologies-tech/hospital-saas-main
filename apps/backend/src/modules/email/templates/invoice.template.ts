import { createBaseTemplate, type BaseTemplateData } from "./base-template";
import type { InvoiceData, PaymentConfirmationData } from "@hospital-saas/types";

export function generateInvoiceEmail(
  data: InvoiceData & BaseTemplateData
): { subject: string; html: string } {
  const {
    patientName,
    invoiceNumber,
    invoiceDate,
    dueDate,
    totalAmount,
    currency,
    paymentLink,
    hospitalName,
    items = [],
  } = data;

  const itemsHtml = items.length > 0 ? `
    <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
      <thead>
        <tr style="background-color: #f5f5f5; border-bottom: 2px solid #e5e5e5;">
          <th style="padding: 12px; text-align: left; border-bottom: 1px solid #e5e5e5;">Description</th>
          <th style="padding: 12px; text-align: center; border-bottom: 1px solid #e5e5e5;">Quantity</th>
          <th style="padding: 12px; text-align: right; border-bottom: 1px solid #e5e5e5;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${items.map(item => `
          <tr style="border-bottom: 1px solid #f5f5f5;">
            <td style="padding: 12px; border-bottom: 1px solid #e5e5e5;">${item.description}</td>
            <td style="padding: 12px; text-align: center; border-bottom: 1px solid #e5e5e5;">${item.quantity}</td>
            <td style="padding: 12px; text-align: right; border-bottom: 1px solid #e5e5e5;">${item.amount}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '';

  const htmlContent = `
    <h2>Invoice ${invoiceNumber}</h2>
    <p>Dear <strong>${patientName}</strong>,</p>
    <p>A new invoice has been generated for your recent services at ${hospitalName}.</p>

    <div class="info-box">
      <p><span class="info-label">Invoice Number:</span> ${invoiceNumber}</p>
      <p><span class="info-label">Invoice Date:</span> ${invoiceDate}</p>
      <p><span class="info-label">Due Date:</span> ${dueDate}</p>
      <p><span class="info-label">Total Amount:</span> <strong>${currency} ${totalAmount}</strong></p>
    </div>

    ${itemsHtml}

    <p style="text-align: center; margin: 30px 0;">
      <a href="${paymentLink}" class="button">Pay Invoice Now</a>
    </p>

    <div class="info-box">
      <p>💳 <strong>Payment Methods:</strong></p>
      <p>We accept credit cards, debit cards, and bank transfers.</p>
    </div>

    <p>Please ensure payment is made by the due date to avoid any late fees.</p>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      If you have any questions about this invoice or need assistance with payment, please don't hesitate to contact us.
    </p>
  `;

  return {
    subject: `Invoice ${invoiceNumber} - ${hospitalName}`,
    html: createBaseTemplate(htmlContent, data),
  };
}

export function generatePaymentConfirmationEmail(
  data: PaymentConfirmationData & BaseTemplateData
): { subject: string; html: string } {
  const {
    patientName,
    invoiceNumber,
    paymentDate,
    amount,
    currency,
    hospitalName,
    receiptLink,
  } = data;

  const htmlContent = `
    <h2 style="color: #10b981;">Payment Confirmed ✅</h2>
    <p>Dear <strong>${patientName}</strong>,</p>
    <p>Great news! We've received your payment for invoice <strong>${invoiceNumber}</strong>.</p>

    <div class="info-box">
      <p><span class="info-label">Invoice Number:</span> ${invoiceNumber}</p>
      <p><span class="info-label">Payment Date:</span> ${paymentDate}</p>
      <p><span class="info-label">Amount Paid:</span> <strong style="color: #10b981;">${currency} ${amount}</strong></p>
    </div>

    ${receiptLink ? `
      <p style="text-align: center; margin: 30px 0;">
        <a href="${receiptLink}" class="button">Download Receipt</a>
      </p>
    ` : ''}

    <p>Thank you for your prompt payment!</p>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      A detailed receipt has been attached to this email for your records.
    </p>
  `;

  return {
    subject: `Payment Confirmation - ${invoiceNumber}`,
    html: createBaseTemplate(htmlContent, data),
  };
}

export function generatePaymentFailedEmail(
  data: InvoiceData & BaseTemplateData
): { subject: string; html: string } {
  const {
    patientName,
    invoiceNumber,
    dueDate,
    totalAmount,
    currency,
    paymentLink,
    hospitalName,
  } = data;

  const htmlContent = `
    <h2 style="color: #ef4444;">Payment Failed</h2>
    <p>Dear <strong>${patientName}</strong>,</p>
    <p>We were unable to process your payment for invoice <strong>${invoiceNumber}</strong>.</p>

    <div class="info-box">
      <p><span class="info-label">Invoice Number:</span> ${invoiceNumber}</p>
      <p><span class="info-label">Amount Due:</span> <strong style="color: #ef4444;">${currency} ${totalAmount}</strong></p>
      <p><span class="info-label">Due Date:</span> ${dueDate}</p>
    </div>

    <p style="text-align: center; margin: 30px 0;">
      <a href="${paymentLink}" class="button">Try Payment Again</a>
    </p>

    <div class="info-box">
      <p>⚠️ <strong>Possible reasons for failure:</strong></p>
      <ul style="font-size: 14px; margin: 5px 0; padding-left: 20px;">
        <li>Insufficient funds</li>
        <li>Incorrect card details</li>
        <li>Card expired or blocked</li>
        <li>Bank declined the transaction</li>
      </ul>
    </div>

    <p>Please update your payment information and try again, or contact your bank for more details.</p>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      If you continue to experience issues, please contact our support team for assistance.
    </p>
  `;

  return {
    subject: `Payment Failed - ${invoiceNumber}`,
    html: createBaseTemplate(htmlContent, data),
  };
}
