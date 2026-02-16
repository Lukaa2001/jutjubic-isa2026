import nodemailer from 'nodemailer';
import { getTransporter } from '../config/email';

export class EmailService {
  static async sendActivationEmail(email: string, token: string): Promise<string | null> {
    const transporter = await getTransporter();
    const activationUrl = `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/auth/activate/${token}`;

    const info = await transporter.sendMail({
      from: '"Jutjubić" <noreply@jutjubic.com>',
      to: email,
      subject: 'Aktivirajte svoj Jutjubić račun',
      html: `
        <h1>Dobrodošli na Jutjubić!</h1>
        <p>Kliknite na link ispod za aktivaciju vašeg računa:</p>
        <a href="${activationUrl}">${activationUrl}</a>
        <p>Link je jednokratan.</p>
      `,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('Preview activation email:', previewUrl);
    }
    return previewUrl ? String(previewUrl) : null;
  }
}
