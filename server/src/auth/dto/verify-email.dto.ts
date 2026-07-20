import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, Matches } from 'class-validator';

export class VerifyEmailDto {
  @ApiProperty({ example: 'candidate@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '123456', description: '6-digit verification code' })
  @Matches(/^\d{6}$/, { message: 'otp must be a 6-digit numeric code' })
  otp!: string;
}
