import nodemailer from 'nodemailer';
import { config } from '../config.js';

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465, // SSL para 465, STARTTLS para 587
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }
  return transporter;
}

/**
 * Envía un email. Devuelve la info del envío de nodemailer.
 * Lanza una excepción si falla (el caller decide cómo manejarlo).
 */
export async function sendMail({ to, subject, text, html }) {
  const transporter = getTransporter();
  return transporter.sendMail({
    from: config.email.from,
    to,
    subject,
    text,
    html,
  });
}
