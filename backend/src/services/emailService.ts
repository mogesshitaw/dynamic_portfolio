import nodemailer from 'nodemailer';
import { emailConfig } from '../config/email.js';
import { emailTemplates } from '../template/emailTemplates.js';
import { prisma } from '../index.js';

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

interface NotificationData {
  userId: string;
  type: 'welcome' | 'project_created' | 'new_comment' | 'new_like' | 'new_message';
  data: Record<string, any>;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  private async getTransporter(): Promise<nodemailer.Transporter> {
    if (!this.transporter) {
      this.transporter = await emailConfig.getTransporter();
    }
    return this.transporter;
  }

  async sendEmail(options: SendEmailOptions): Promise<void> {
    try {
      const transporter = await this.getTransporter();
      
      const mailOptions = {
        from: process.env.FROM_EMAIL || '"DevPortfolio" <noreply@devportfolio.com>',
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]*>/g, ''),
      };

      const info = await transporter.sendMail(mailOptions);
      
      console.log(`✅ Email sent: ${info.messageId}`);
      
      // Show preview URL in development
      if (process.env.NODE_ENV !== 'production') {
        const testAccount = emailConfig.getTestAccount();
        if (testAccount) {
          console.log(`📬 Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
        }
      }
    } catch (error) {
      console.error('❌ Failed to send email:', error);
      throw error;
    }
  }

  async createAndSendNotification(notificationData: NotificationData): Promise<void> {
    try {
      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: notificationData.userId },
        select: { email: true, fullName: true }
      });

      if (!user) {
        console.error(`User ${notificationData.userId} not found`);
        return;
      }

      // Prepare template data
      const templateData = {
        userName: user.fullName,
        year: new Date().getFullYear(),
        ...notificationData.data,
      };

      // Get appropriate template
      let emailContent;
      switch (notificationData.type) {
        case 'welcome':
          emailContent = emailTemplates.welcome(templateData);
          break;
        case 'project_created':
          emailContent = emailTemplates.projectCreated(templateData);
          break;
        case 'new_comment':
          emailContent = emailTemplates.newComment(templateData);
          break;
        case 'new_like':
          emailContent = emailTemplates.newLike(templateData);
          break;
        case 'new_message':
          emailContent = emailTemplates.newMessage(templateData);
          break;
        default:
          console.error(`Unknown notification type: ${notificationData.type}`);
          return;
      }

      // Save to database
      await prisma.notification.create({
        data: {
          userId: notificationData.userId,
          type: notificationData.type,
          title: emailContent.subject,
          content: notificationData.data.content || '',
          data: notificationData.data,
        },
      });

      // Send email
      await this.sendEmail({
        to: user.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });

    } catch (error) {
      console.error('❌ Failed to create and send notification:', error);
    }
  }

  // Convenience methods
  async sendWelcome(userId: string): Promise<void> {
    await this.createAndSendNotification({
      userId,
      type: 'welcome',
      data: {},
    });
  }

  async sendProjectCreated(userId: string, projectTitle: string, projectId: string): Promise<void> {
    await this.createAndSendNotification({
      userId,
      type: 'project_created',
      data: { projectTitle, projectId },
    });
  }

  async sendNewComment(
    projectOwnerId: string,
    commenterName: string,
    projectTitle: string,
    projectId: string,
    commentContent: string
  ): Promise<void> {
    await this.createAndSendNotification({
      userId: projectOwnerId,
      type: 'new_comment',
      data: { commenterName, projectTitle, projectId, commentContent },
    });
  }

  async sendNewLike(
    projectOwnerId: string,
    likerName: string,
    projectTitle: string,
    projectId: string
  ): Promise<void> {
    await this.createAndSendNotification({
      userId: projectOwnerId,
      type: 'new_like',
      data: { likerName, projectTitle, projectId },
    });
  }

  async sendNewMessage(
    recipientId: string,
    senderName: string,
    projectTitle: string,
    messageContent: string
  ): Promise<void> {
    await this.createAndSendNotification({
      userId: recipientId,
      type: 'new_message',
      data: { senderName, projectTitle, messageContent },
    });
  }
}

export const emailService = new EmailService();