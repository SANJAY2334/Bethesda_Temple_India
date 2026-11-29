import nodemailer from 'nodemailer'
import { logger } from '../utils/logger.js'

let transporter = null

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getTransporter() {
  if (transporter) return transporter

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    logger.warn('Email service not fully configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS to enable email.')
    return null
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  })

  return transporter
}

export async function sendContactMail(data) {
  const transporter = getTransporter()
  if (!transporter) {
    logger.error('Email service is not configured. Contact form will not send.')
    throw new Error('Email service is not configured')
  }

  const { name, email, message } = data
  const contactEmail = process.env.CONTACT_EMAIL || process.env.SMTP_USER

  if (!contactEmail) {
    throw new Error('CONTACT_EMAIL or SMTP_USER must be configured')
  }

  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>')

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: contactEmail,
      replyTo: email,
      subject: `Contact Form: Message from ${name.replace(/[\r\n]/g, '')}`,
      text: message,
      html: `
        <h2>Contact Form Submission</h2>
        <p><strong>From:</strong> ${safeName} (${safeEmail})</p>
        <p><strong>Message:</strong></p>
        <p>${safeMessage}</p>
      `,
    })
  } catch (error) {
    logger.error({ error }, 'Failed to send contact email')
    throw new Error('Failed to send email')
  }
}

export async function sendPrayerNotification(data) {
  const transporter = getTransporter()
  if (!transporter) {
    logger.error('Email service is not configured. Prayer notifications will not send.')
    return
  }

  const { name, email, message, confidential } = data
  const prayerEmail = process.env.PRAYER_EMAIL || process.env.CONTACT_EMAIL || process.env.SMTP_USER

  if (!prayerEmail) return

  const safeName = escapeHtml(name)
  const safeEmail = escapeHtml(email)
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>')
  const sanitizedSubjectSnippet = message.substring(0, 50).replace(/[\r\n]/g, ' ')

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: prayerEmail,
      replyTo: confidential ? process.env.SMTP_USER : email,
      subject: `Prayer Request${confidential ? ' (CONFIDENTIAL)' : ''}: ${sanitizedSubjectSnippet}...`,
      text: `${message}\n\nFrom: ${name}${confidential ? '' : ` (${email})`}`,
      html: `
        <h2>Prayer Request${confidential ? ' (CONFIDENTIAL)' : ''}</h2>
        <p>${safeMessage}</p>
        <hr>
        <p><em>From: ${safeName}${confidential ? '' : ` (${safeEmail})`}</em></p>
      `,
    })
  } catch (error) {
    logger.error({ error }, 'Failed to send prayer notification')
  }
}
