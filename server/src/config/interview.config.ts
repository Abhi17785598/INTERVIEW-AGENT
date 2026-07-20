import { registerAs } from '@nestjs/config';

export default registerAs('interview', () => ({
  totalQuestions: parseInt(process.env.INTERVIEW_TOTAL_QUESTIONS ?? '5', 10),
  maxRetries: parseInt(process.env.INTERVIEW_MAX_RETRIES ?? '3', 10),
}));
