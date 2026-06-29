import { createBaseTemplate, type BaseTemplateData } from "./base-template";
import type { AppointmentReminderData } from "@hospital-saas/types";

export function generateAppointmentReminderEmail(
  data: AppointmentReminderData & BaseTemplateData
): { subject: string; html: string } {
  const {
    patientName,
    doctorName,
    appointmentDate,
    appointmentTime,
    reason,
    hospitalName,
    hospitalPhone,
    hospitalAddress,
  } = data;

  const htmlContent = `
    <h2>Appointment Reminder</h2>
    <p>Dear <strong>${patientName}</strong>,</p>
    <p>This is a friendly reminder about your upcoming appointment.</p>

    <div class="info-box">
      <p><span class="info-label">📅 Date:</span> ${appointmentDate}</p>
      <p><span class="info-label">⏰ Time:</span> ${appointmentTime}</p>
      <p><span class="info-label">👨‍⚕️ Doctor:</span> ${doctorName}</p>
      <p><span class="info-label">📋 Reason:</span> ${reason}</p>
    </div>

    <p>Please arrive 15 minutes before your scheduled appointment time.</p>

    ${hospitalPhone ? `<p>If you need to reschedule or cancel, please call us at <strong>${hospitalPhone}</strong>.</p>` : ''}

    <p>We look forward to seeing you!</p>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      Note: This is an automated reminder. If you have already confirmed or cancelled this appointment, please disregard this message.
    </p>
  `;

  return {
    subject: `Appointment Reminder - ${appointmentDate} at ${appointmentTime}`,
    html: createBaseTemplate(htmlContent, data),
  };
}

export function generateAppointmentConfirmationEmail(
  data: AppointmentReminderData & BaseTemplateData
): { subject: string; html: string } {
  const { patientName, doctorName, appointmentDate, appointmentTime, reason } = data;

  const htmlContent = `
    <h2>Appointment Confirmed</h2>
    <p>Dear <strong>${patientName}</strong>,</p>
    <p>Your appointment has been successfully scheduled.</p>

    <div class="info-box">
      <p><span class="info-label">📅 Date:</span> ${appointmentDate}</p>
      <p><span class="info-label">⏰ Time:</span> ${appointmentTime}</p>
      <p><span class="info-label">👨‍⚕️ Doctor:</span> ${doctorName}</p>
      <p><span class="info-label">📋 Reason:</span> ${reason}</p>
    </div>

    <p>You will receive a reminder email before your appointment.</p>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #888;">
      Please arrive 15 minutes before your scheduled appointment time.
    </p>
  `;

  return {
    subject: `Appointment Confirmation - ${appointmentDate} at ${appointmentTime}`,
    html: createBaseTemplate(htmlContent, data),
  };
}

export function generateAppointmentCancellationEmail(
  data: AppointmentReminderData & BaseTemplateData
): { subject: string; html: string } {
  const { patientName, doctorName, appointmentDate, appointmentTime } = data;

  const htmlContent = `
    <h2>Appointment Cancelled</h2>
    <p>Dear <strong>${patientName}</strong>,</p>
    <p>Your appointment has been cancelled.</p>

    <div class="info-box">
      <p><span class="info-label">📅 Date:</span> ${appointmentDate}</p>
      <p><span class="info-label">⏰ Time:</span> ${appointmentTime}</p>
      <p><span class="info-label">👨‍⚕️ Doctor:</span> ${doctorName}</p>
    </div>

    <p>If you did not request this cancellation or would like to reschedule, please contact us as soon as possible.</p>

    ${data.hospitalPhone ? `<p>📞 <strong>${data.hospitalPhone}</strong></p>` : ''}
  `;

  return {
    subject: `Appointment Cancelled - ${appointmentDate} at ${appointmentTime}`,
    html: createBaseTemplate(htmlContent, data),
  };
}
