import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthEventType, OtpPurpose, User, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from '../audit/audit-log.service';
import { BCRYPT_SALT_ROUNDS } from '../common/constants/security.constants';
import { RequestClientInfo } from '../common/decorators/client-info.decorator';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationOtpDto } from './dto/resend-verification-otp.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { AuthResponseEntity } from './entities/auth-response.entity';
import { UserResponseEntity } from './entities/user-response.entity';
import { TokenPairEntity } from './entities/token-pair.entity';
import { OtpService } from './otp.service';

type TokenPair = TokenPairEntity;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly otpService: OtpService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async register(dto: RegisterDto, clientInfo: RequestClientInfo): Promise<UserResponseEntity> {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);

    const user = await this.prisma.user.create({
      data: { email: dto.email, passwordHash, role: UserRole.CANDIDATE },
    });

    await this.otpService.generateAndSend(user, OtpPurpose.EMAIL_VERIFICATION);

    await this.auditLogService.recordAuthEvent({
      eventType: AuthEventType.REGISTER,
      userId: user.id,
      email: user.email,
      ...clientInfo,
    });

    return this.toUserResponse(user);
  }

  async login(dto: LoginDto, clientInfo: RequestClientInfo): Promise<AuthResponseEntity> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      await this.auditLogService.recordAuthEvent({
        eventType: AuthEventType.LOGIN_FAILED,
        email: dto.email,
        ...clientInfo,
        metadata: { reason: 'user_not_found' },
      });
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.auditLogService.recordAuthEvent({
        eventType: AuthEventType.LOGIN_FAILED,
        userId: user.id,
        email: user.email,
        ...clientInfo,
        metadata: { reason: 'account_locked' },
      });
      throw new ForbiddenException(
        `Account is temporarily locked due to multiple failed login attempts. Try again after ${user.lockedUntil.toISOString()}`,
      );
    }

    if (!user.isVerified) {
      await this.auditLogService.recordAuthEvent({
        eventType: AuthEventType.LOGIN_FAILED,
        userId: user.id,
        email: user.email,
        ...clientInfo,
        metadata: { reason: 'email_not_verified' },
      });
      throw new ForbiddenException('Please verify your email before logging in');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      await this.handleFailedLogin(user, clientInfo);
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.issueTokens(user);
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        refreshTokenHash: await bcrypt.hash(tokens.refreshToken, BCRYPT_SALT_ROUNDS),
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    await this.auditLogService.recordAuthEvent({
      eventType: AuthEventType.LOGIN_SUCCESS,
      userId: user.id,
      email: user.email,
      ...clientInfo,
    });

    return { user: this.toUserResponse(user), ...tokens };
  }

  async refreshTokens(
    userId: string,
    providedRefreshToken: string,
    clientInfo: RequestClientInfo,
  ): Promise<TokenPair> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException('Access denied');
    }

    const refreshTokenMatches = await bcrypt.compare(providedRefreshToken, user.refreshTokenHash);
    if (!refreshTokenMatches) {
      // Possible token theft/reuse: invalidate the stored session token defensively.
      await this.prisma.user.update({
        where: { id: user.id },
        data: { refreshTokenHash: null },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.issueTokens(user);
    await this.persistRefreshToken(user.id, tokens.refreshToken);

    await this.auditLogService.recordAuthEvent({
      eventType: AuthEventType.TOKEN_REFRESH,
      userId: user.id,
      email: user.email,
      ...clientInfo,
    });

    return tokens;
  }

  async logout(userId: string, clientInfo: RequestClientInfo): Promise<void> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null },
    });

    await this.auditLogService.recordAuthEvent({
      eventType: AuthEventType.LOGOUT,
      userId: user.id,
      email: user.email,
      ...clientInfo,
    });
  }

  async getMe(userId: string): Promise<UserResponseEntity> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return this.toUserResponse(user);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    clientInfo: RequestClientInfo,
  ): Promise<void> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const currentPasswordMatches = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!currentPasswordMatches) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, BCRYPT_SALT_ROUNDS);

    // Clearing the refresh token forces re-authentication on all other sessions.
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash, refreshTokenHash: null },
    });

    await this.auditLogService.recordAuthEvent({
      eventType: AuthEventType.PASSWORD_CHANGED,
      userId: user.id,
      email: user.email,
      ...clientInfo,
    });
  }

  async verifyEmail(dto: VerifyEmailDto, clientInfo: RequestClientInfo): Promise<AuthResponseEntity> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      throw new BadRequestException('Invalid or expired code');
    }

    await this.otpService.verify(user.id, OtpPurpose.EMAIL_VERIFICATION, dto.otp);

    const verifiedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });

    const tokens = await this.issueTokens(verifiedUser);
    await this.persistRefreshToken(verifiedUser.id, tokens.refreshToken);

    await this.auditLogService.recordAuthEvent({
      eventType: AuthEventType.EMAIL_VERIFIED,
      userId: verifiedUser.id,
      email: verifiedUser.email,
      ...clientInfo,
    });

    return { user: this.toUserResponse(verifiedUser), ...tokens };
  }

  async resendVerificationOtp(dto: ResendVerificationOtpDto): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    if (user && !user.isVerified) {
      await this.otpService.generateAndSend(user, OtpPurpose.EMAIL_VERIFICATION);
      await this.auditLogService.recordAuthEvent({
        eventType: AuthEventType.EMAIL_VERIFICATION_REQUESTED,
        userId: user.id,
        email: user.email,
      });
    }
    // Always resolve silently regardless of outcome to avoid leaking account existence/state.
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    if (user) {
      await this.otpService.generateAndSend(user, OtpPurpose.PASSWORD_RESET);
      await this.auditLogService.recordAuthEvent({
        eventType: AuthEventType.PASSWORD_RESET_REQUESTED,
        userId: user.id,
        email: user.email,
      });
    }
    // Always resolve silently regardless of outcome to avoid leaking account existence.
  }

  async resetPassword(dto: ResetPasswordDto, clientInfo: RequestClientInfo): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      throw new BadRequestException('Invalid or expired code');
    }

    await this.otpService.verify(user.id, OtpPurpose.PASSWORD_RESET, dto.otp);

    const passwordHash = await bcrypt.hash(dto.newPassword, BCRYPT_SALT_ROUNDS);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        refreshTokenHash: null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    await this.auditLogService.recordAuthEvent({
      eventType: AuthEventType.PASSWORD_RESET_SUCCEEDED,
      userId: user.id,
      email: user.email,
      ...clientInfo,
    });
  }

  private async handleFailedLogin(user: User, clientInfo: RequestClientInfo): Promise<void> {
    const maxAttempts = this.configService.get<number>('security.maxFailedLoginAttempts') ?? 5;
    const lockoutMinutes = this.configService.get<number>('security.lockoutDurationMinutes') ?? 15;

    const failedLoginAttempts = user.failedLoginAttempts + 1;
    const shouldLock = failedLoginAttempts >= maxAttempts;

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: shouldLock ? 0 : failedLoginAttempts,
        lockedUntil: shouldLock ? new Date(Date.now() + lockoutMinutes * 60 * 1000) : user.lockedUntil,
      },
    });

    await this.auditLogService.recordAuthEvent({
      eventType: shouldLock ? AuthEventType.ACCOUNT_LOCKED : AuthEventType.LOGIN_FAILED,
      userId: user.id,
      email: user.email,
      ...clientInfo,
      metadata: { reason: 'invalid_password', failedLoginAttempts },
    });
  }

  private async issueTokens(user: User): Promise<TokenPair> {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: this.configService.get<string>('jwt.accessExpiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async persistRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const refreshTokenHash = await bcrypt.hash(refreshToken, BCRYPT_SALT_ROUNDS);
    await this.prisma.user.update({ where: { id: userId }, data: { refreshTokenHash } });
  }

  private toUserResponse(user: User): UserResponseEntity {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };
  }
}
