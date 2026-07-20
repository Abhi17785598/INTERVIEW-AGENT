import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MAIL_SERVICE } from './mail.interface';
import { ConsoleMailProvider } from './providers/console-mail.provider';

/**
 * Resolves the active mail provider from `MAIL_PROVIDER`. Add new cases here
 * (e.g. 'smtp', 'resend', 'sendgrid') as real providers are implemented -
 * everything else in the app depends only on the IMailService interface via
 * the MAIL_SERVICE token, so no consumer needs to change.
 */
const mailProviderFactory = (configService: ConfigService) => {
  const provider = configService.get<string>('mail.provider');

  switch (provider) {
    case 'console':
    default:
      return new ConsoleMailProvider();
  }
};

@Global()
@Module({
  providers: [
    {
      provide: MAIL_SERVICE,
      useFactory: mailProviderFactory,
      inject: [ConfigService],
    },
  ],
  exports: [MAIL_SERVICE],
})
export class MailModule {}
