import { MailService } from '@sendgrid/mail';

// SendGrid email service
export class SendGridService {
  private mailService: MailService;
  private isConfigured: boolean = false;

  constructor() {
    this.mailService = new MailService();
    this.initializeService();
  }

  private initializeService() {
    const apiKey = process.env.SENDGRID_API_KEY;
    if (apiKey) {
      this.mailService.setApiKey(apiKey);
      this.isConfigured = true;
      console.log('✅ SendGrid service initialized');
    } else {
      console.log('⚠️ SendGrid API key not found. Email notifications will be simulated.');
    }
  }

  async sendCircularNotification({
    to,
    from = process.env.SENDGRID_FROM_EMAIL || 'noreply@company.com',
    subject,
    html,
    text,
  }: {
    to: string;
    from?: string;
    subject: string;
    html?: string;
    text?: string;
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.isConfigured) {
      // Simulate sending when SendGrid is not configured
      console.log(`📧 [SIMULATED] Email to: ${to}`);
      console.log(`📧 [SIMULATED] Subject: ${subject}`);
      console.log(`📧 [SIMULATED] Body: ${text || html}`);
      return {
        success: true,
        messageId: `simulated-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      };
    }

    try {
      const message = {
        to,
        from,
        subject,
        text,
        html: html || text,
      };

      const [response] = await this.mailService.send(message);
      
      return {
        success: true,
        messageId: response.headers['x-message-id'] as string,
      };
    } catch (error: any) {
      console.error('SendGrid error:', error);
      return {
        success: false,
        error: error.message || 'Failed to send email',
      };
    }
  }

  async sendBulkCircularNotifications({
    recipients,
    from = process.env.SENDGRID_FROM_EMAIL || 'noreply@company.com',
    subject,
    htmlTemplate,
    textTemplate,
    circularData,
  }: {
    recipients: Array<{ email: string; name: string; [key: string]: any }>;
    from?: string;
    subject: string;
    htmlTemplate?: string;
    textTemplate?: string;
    circularData: {
      circularReference: string;
      circularTitle: string;
      customMessage?: string;
    };
  }): Promise<{
    successful: number;
    failed: number;
    results: Array<{ email: string; success: boolean; messageId?: string; error?: string }>;
  }> {
    const results = [];
    let successful = 0;
    let failed = 0;

    for (const recipient of recipients) {
      try {
        // Replace template placeholders
        const personalizedSubject = this.replacePlaceholders(subject, {
          ...circularData,
          recipientName: recipient.name,
        });

        const personalizedHtml = htmlTemplate ? this.replacePlaceholders(htmlTemplate, {
          ...circularData,
          recipientName: recipient.name,
        }) : undefined;

        const personalizedText = textTemplate ? this.replacePlaceholders(textTemplate, {
          ...circularData,
          recipientName: recipient.name,
        }) : undefined;

        const result = await this.sendCircularNotification({
          to: recipient.email,
          from,
          subject: personalizedSubject,
          html: personalizedHtml,
          text: personalizedText || personalizedHtml,
        });

        if (result.success) {
          successful++;
        } else {
          failed++;
        }

        results.push({
          email: recipient.email,
          ...result,
        });

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error: any) {
        failed++;
        results.push({
          email: recipient.email,
          success: false,
          error: error.message,
        });
      }
    }

    return { successful, failed, results };
  }

  private replacePlaceholders(template: string, data: Record<string, string>): string {
    let result = template;
    Object.entries(data).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      result = result.replace(new RegExp(placeholder, 'g'), value || '');
    });
    return result;
  }

  isServiceConfigured(): boolean {
    return this.isConfigured;
  }
}

export const sendGridService = new SendGridService();