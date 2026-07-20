import { plainToInstance } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  validateSync,
} from 'class-validator';

enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsEnum(NodeEnv)
  @IsOptional()
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(0)
  @Max(65535)
  @IsOptional()
  PORT = 5000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_EXPIRES_IN!: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_EXPIRES_IN!: string;

  @IsString()
  @IsNotEmpty()
  CORS_ORIGINS!: string;

  @IsString()
  @IsNotEmpty()
  GEMINI_API_KEY!: string;

  @IsString()
  @IsNotEmpty()
  GEMINI_MODEL!: string;

  @IsUrl({ require_tld: false })
  GEMINI_BASE_URL!: string;

  @IsInt()
  @Min(1)
  INTERVIEW_TOTAL_QUESTIONS!: number;

  @IsInt()
  @Min(0)
  INTERVIEW_MAX_RETRIES!: number;

  @IsInt()
  @Min(1)
  AUTH_MAX_FAILED_LOGIN_ATTEMPTS!: number;

  @IsInt()
  @Min(1)
  AUTH_LOCKOUT_DURATION_MINUTES!: number;

  @IsInt()
  @Min(1)
  AUTH_OTP_EXPIRY_MINUTES!: number;

  @IsString()
  @IsNotEmpty()
  MAIL_PROVIDER!: string;

  @IsEmail()
  MAIL_FROM_ADDRESS!: string;

  @IsString()
  @IsNotEmpty()
  MAIL_FROM_NAME!: string;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, { skipMissingProperties: false });

  if (errors.length > 0) {
    const messages = errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .join('; ');
    throw new Error(`Environment validation failed: ${messages}`);
  }

  return validatedConfig;
}
