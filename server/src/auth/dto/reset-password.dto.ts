import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsStrongPassword, Matches, MaxLength } from 'class-validator';
import { MAX_PASSWORD_LENGTH, STRONG_PASSWORD_OPTIONS } from '../../common/constants/security.constants';

export class ResetPasswordDto {
  @ApiProperty({ example: 'candidate@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '123456', description: '6-digit password reset code' })
  @Matches(/^\d{6}$/, { message: 'otp must be a 6-digit numeric code' })
  otp!: string;

  @ApiProperty({
    example: 'NewStrongP@ss1',
    description:
      'Minimum 8 characters, including at least one lowercase, one uppercase, one number and one symbol',
  })
  @IsStrongPassword(STRONG_PASSWORD_OPTIONS)
  @MaxLength(MAX_PASSWORD_LENGTH)
  newPassword!: string;
}
