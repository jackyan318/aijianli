import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  try {
    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'noreply@resumeai.pro',
      to,
      subject,
      html,
    });

    return { success: true, data };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error };
  }
}

export async function sendSubscriptionConfirmation(
  email: string,
  plan: string,
  amount: number
) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { background: #f9fafb; padding: 20px; }
        .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>ResumeAI Pro</h1>
        </div>
        <div class="content">
          <h2>Thank you for your subscription!</h2>
          <p>Your subscription has been confirmed.</p>
          <p><strong>Plan:</strong> ${plan}</p>
          <p><strong>Amount:</strong> $${(amount / 100).toFixed(2)}</p>
          <p>You can now start optimizing your resume!</p>
          <p style="margin-top: 20px;">
            <a href="https://resumeai.pro/dashboard" class="button">Go to Dashboard</a>
          </p>
        </div>
        <div class="footer">
          <p>ResumeAI Pro - AI-Powered Resume Optimization</p>
          <p>© 2026 ResumeAI Pro. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: 'Welcome to ResumeAI Pro - Subscription Confirmed',
    html,
  });
}

export async function sendSubscriptionCanceled(email: string) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #6b7280; color: white; padding: 20px; text-align: center; }
        .content { background: #f9fafb; padding: 20px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>ResumeAI Pro</h1>
        </div>
        <div class="content">
          <h2>Subscription Canceled</h2>
          <p>Your subscription has been canceled.</p>
          <p>You will continue to have access until the end of your current billing period.</p>
          <p>We hope to see you again soon!</p>
        </div>
        <div class="footer">
          <p>ResumeAI Pro - AI-Powered Resume Optimization</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: 'ResumeAI Pro - Subscription Canceled',
    html,
  });
}
