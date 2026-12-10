import { createHmac } from "crypto";
import { resolve } from "path";
import { create } from "express-handlebars";
import nodemailer from "nodemailer";
import environment from "../config/environment";

import { FacilityEmailVerification } from "../db";

const { GMAIL_USER, GMAIL_APP_PASSWORD } = environment;
const emailRenderer = create();

const maxAttempts = 5;

export const codeDigest = (verificationId, code) => {
  return createHmac("sha256", GMAIL_APP_PASSWORD).update(`hfl-facility-email:${verificationId}:${code}`).digest("hex");
};

const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD,
    },
  });
};

/**
 * EmailService class to handle email sending functionality.
 *
 * This class contains methods for sending emails via NodeMailer (SMTP)
 * as well as loading email templates for dynamic email generation.
 */
class EmailService {
  /**
   * ✅ Sends an email using the NodeMailer/AWS  transport.
   *
   * @static
   * @param {string} from - The email address of the sender.
   * @param {string} to - The recipient's email address.
   * @param {string} subject - The subject line of the email.
   * @param {string} html - The HTML content of the email.
   *
   * @returns {Promise<object>} - Returns the result of sending the email.
   * @throws {Error} - Throws an error if sending the email fails.
   */
  static async sendEmail(from, to, subject, html) {
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) throw new Error("Gmail credentials are missing");

    const transporter = createTransporter();

    try {
      const info = await transporter.sendMail({ from, to, subject, html });
      return info;
    } catch (error) {
      console.error("Error sending email:", error);
      throw error;
    }
  }

  /**
   * ✅ Loads an email template and renders it with the provided data.
   *
   * @static
   * @param {object} data - The data to inject into the email template.
   * @param {string} emailType - The name of the HTML template file (without extension).
   *
   * @returns {Promise<string>} - Returns the rendered HTML email template.
   */
  static async getEmailTemplate(data, emailType) {
    const templatePath = resolve(__dirname, "../views/email", `${emailType}.html`);
    return emailRenderer.render(templatePath, data);
  }

  static async verifyFacilityEmailCode(email, verificationId, code) {
    const filter = {
      _id: email.toLowerCase(),
      verificationId,
      expiresAt: { $gt: new Date() },
      attempts: { $lt: maxAttempts },
    };
    const digest = codeDigest(verificationId, code);

    // Count only incorrect guesses so a valid request can be retried after a failed save.
    await FacilityEmailVerification.updateOne({ ...filter, digest: { $ne: digest } }, { $inc: { attempts: 1 } });
    return Boolean(await FacilityEmailVerification.exists({ ...filter, digest }));
  }
}

export default EmailService;
