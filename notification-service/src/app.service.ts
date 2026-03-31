import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(private readonly mailerService: MailerService) {}

  async sendWelcomeEmail(payload: { name: string; email: string }) {
    this.logger.log(
      `Sending welcome email to ${payload.email} using template boas-vindas`,
    );

    await this.mailerService.sendMail({
      to: payload.email,
      subject: 'Bem-vindo à plataforma',
      template: 'boas-vindas',
      context: {
        name: payload.name,
        activationLink: 'http://localhost:3000/ativar',
      },
    });

    this.logger.log(`Welcome email dispatched to ${payload.email}`);
  }
}
