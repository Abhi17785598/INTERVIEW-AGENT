import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class UserResponseEntity {
  @ApiProperty({ example: 'b3f1c8e2-1234-4a5b-9c3d-abcdef123456' })
  id!: string;

  @ApiProperty({ example: 'candidate@example.com' })
  email!: string;

  @ApiProperty({ enum: UserRole, example: UserRole.CANDIDATE })
  role!: UserRole;

  @ApiProperty({ example: true })
  isVerified!: boolean;

  @ApiProperty({ example: '2026-07-17T10:00:00.000Z', nullable: true })
  lastLoginAt!: Date | null;

  @ApiProperty({ example: '2026-07-17T10:00:00.000Z' })
  createdAt!: Date;
}
