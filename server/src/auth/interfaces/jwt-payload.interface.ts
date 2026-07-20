import { UserRole } from '@prisma/client';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface RefreshTokenRequestUser extends JwtPayload {
  refreshToken: string;
}
