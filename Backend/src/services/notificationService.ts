import nodemailer from 'nodemailer';
import { config } from '../config';
import { Notification } from '../models';
import { NotificationType } from '../types';
import { logger } from '../utils/logger';

const transporter = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: false,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    })
  : null;

export const notificationService = {
  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    if (!transporter) {
      logger.info(`[Email Mock] To: ${to}, Subject: ${subject}`);
      return;
    }
    try {
      await transporter.sendMail({ from: config.smtp.from, to, subject, html });
    } catch (error) {
      logger.error('Failed to send email', { error, to });
    }
  },

  async sendSms(mobile: string, message: string): Promise<void> {
    if (!config.sms.apiUrl) {
      logger.info(`[SMS Mock] To: ${mobile}, Message: ${message}`);
      return;
    }
    try {
      await fetch(config.sms.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.sms.apiKey}` },
        body: JSON.stringify({ mobile, message }),
      });
    } catch (error) {
      logger.error('Failed to send SMS', { error, mobile });
    }
  },

  async sendOtp(mobile?: string, email?: string, otp?: string): Promise<void> {
    const message = `Your DGP verification OTP is: ${otp}. Valid for 10 minutes.`;
    if (mobile) await this.sendSms(mobile, message);
    if (email) await this.sendEmail(email, 'DGP OTP Verification', `<p>${message}</p>`);
  },

  async createInAppNotification(
    userId: number,
    title: string,
    message: string,
    type: NotificationType,
    grievanceId?: number
  ): Promise<void> {
    await Notification.create({
      UserId: userId,
      GrievanceId: grievanceId,
      Title: title,
      Message: message,
      Type: type,
      Channel: 'IN_APP',
    });
  },

  async notifyGrievanceEvent(
    userId: number,
    email: string,
    mobile: string,
    type: NotificationType,
    grievanceNumber: string,
    grievanceId: number,
    extraMessage?: string
  ): Promise<void> {
    const titles: Record<NotificationType, string> = {
      [NotificationType.GRIEVANCE_SUBMITTED]: 'Grievance Submitted',
      [NotificationType.GRIEVANCE_ASSIGNED]: 'Grievance Assigned',
      [NotificationType.GRIEVANCE_ESCALATED]: 'Grievance Escalated',
      [NotificationType.GRIEVANCE_RESOLVED]: 'Grievance Resolved',
      [NotificationType.GRIEVANCE_REOPENED]: 'Grievance Reopened',
      [NotificationType.GRIEVANCE_CLOSED]: 'Grievance Closed',
      [NotificationType.INFO_REQUIRED]: 'Additional Information Required',
      [NotificationType.REMINDER]: 'Grievance Reminder',
    };

    const title = titles[type];
    const message = `Grievance ${grievanceNumber}: ${extraMessage || title}`;

    await this.createInAppNotification(userId, title, message, type, grievanceId);
    await this.sendEmail(email, title, `<p>${message}</p>`);
    await this.sendSms(mobile, message);
  },
};
