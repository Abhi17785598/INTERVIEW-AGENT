import { registerAs } from '@nestjs/config';

export default registerAs('security', () => ({
  maxFailedLoginAttempts: parseInt(process.env.AUTH_MAX_FAILED_LOGIN_ATTEMPTS ?? '5', 10),
  lockoutDurationMinutes: parseInt(process.env.AUTH_LOCKOUT_DURATION_MINUTES ?? '15', 10),
  otpExpiryMinutes: parseInt(process.env.AUTH_OTP_EXPIRY_MINUTES ?? '10', 10),
}));
