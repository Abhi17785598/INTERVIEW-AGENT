import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsStrongPassword, MaxLength } from 'class-validator';
import { MAX_PASSWORD_LENGTH, STRONG_PASSWORD_OPTIONS } from '../../common/constants/security.constants';

export class ChangePasswordDto {
  @ApiProperty({ example: 'CurrentP@ss1' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_PASSWORD_LENGTH)
  currentPassword!: string;

  @ApiProperty({
    example: 'NewStrongP@ss1',
    description:
      'Minimum 8 characters, including at least one lowercase, one uppercase, one number and one symbol',
  })
  @IsStrongPassword(STRONG_PASSWORD_OPTIONS)
  @MaxLength(MAX_PASSWORD_LENGTH)
  newPassword!: string;
}
