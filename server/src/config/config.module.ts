import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './app.config';
import jwtConfig from './jwt.config';
import geminiConfig from './gemini.config';
import interviewConfig from './interview.config';
import securityConfig from './security.config';
import mailConfig from './mail.config';
import { validateEnv } from './env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      load: [appConfig, jwtConfig, geminiConfig, interviewConfig, securityConfig, mailConfig],
      validate: validateEnv,
    }),
  ],
})
export class AppConfigModule {}
