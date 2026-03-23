// Email Service
// Handles sending emails via SMTP using nodemailer.

const nodemailer = require('nodemailer');

class EmailService {
  /**
   * Send an application email with optional resume attachment.
   * @param {string} to              - Recipient email address
   * @param {string} subject         - Email subject
   * @param {string} body            - Email body (plain text)
   * @param {string|null} attachmentPath - Absolute path to the resume file (or null)
   * @param {string|null} attachmentName - File name for the attachment (or null)
   */
  static async sendApplicationEmail(to, subject, body, attachmentPath, attachmentName) {
    if (!process.env.SMTP_FROM) {
      throw new Error('SMTP_FROM environment variable is not configured');
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: process.env.SMTP_FROM,
      to,
      subject,
      text: body,
    };

    if (attachmentPath) {
      mailOptions.attachments = [
        {
          filename: attachmentName || 'resume.pdf',
          path: attachmentPath,
        },
      ];
    }

    await transporter.sendMail(mailOptions);
  }

  /**
   * Send a welcome email to a newly registered user.
   * @param {string} email - Recipient email address
   * @param {string} name  - Recipient name
   */
  static async sendWelcomeEmail(email, name) {
    // TODO: implement with nodemailer / SendGrid / etc.
    console.log(`[EmailService] Welcome email stub — would send to: ${email} (${name})`);
  }

  /**
   * Send a password reset email.
   * @param {string} email     - Recipient email address
   * @param {string} resetUrl  - The password-reset URL
   */
  static async sendPasswordResetEmail(email, resetUrl) {
    // TODO: implement with nodemailer / SendGrid / etc.
    console.log(`[EmailService] Password reset stub — would send to: ${email}`);
  }
}

module.exports = EmailService;
