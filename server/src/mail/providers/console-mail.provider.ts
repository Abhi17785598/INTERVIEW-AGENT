import { Injectable, Logger } from '@nestjs/common';
import { IMailService, SendMailOptions } from '../mail.interface';

/**
 * Default fallback provider used when no real email provider (SMTP, Resend,
 * SendGrid, ...) is configured. Logs the message instead of sending it so the
 * auth flows remain fully functional in local/dev environments.
 */
@Injectable()
export class ConsoleMailProvider implements IMailService {
  private readonly logger = new Logger(ConsoleMailProvider.name);

  async sendMail(options: SendMailOptions): Promise<void> {
    this.logger.log(
      `[MAIL:console] to=${options.to} subject="${options.subject}"\n${options.text ?? options.html}`,
    );
  }
}
