import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsStrongPassword, MaxLength } from 'class-validator';
import { MAX_PASSWORD_LENGTH, STRONG_PASSWORD_OPTIONS } from '../../common/constants/security.constants';

export class RegisterDto {
  @ApiProperty({ example: 'candidate@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'StrongP@ss1',
    description:
      'Minimum 8 characters, including at least one lowercase, one uppercase, one number and one symbol',
  })
  @IsStrongPassword(STRONG_PASSWORD_OPTIONS)
  @MaxLength(MAX_PASSWORD_LENGTH)
  password!: string;
}
