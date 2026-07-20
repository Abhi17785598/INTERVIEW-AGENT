import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ClientInfo, RequestClientInfo } from '../common/decorators/client-info.decorator';
import { ResponseMessage } from '../common/decorators/response-message.decorator';
import { ApiCreatedResponseData, ApiOkResponseData } from '../common/decorators/api-response-wrapper.decorator';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationOtpDto } from './dto/resend-verification-otp.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { AuthResponseEntity } from './entities/auth-response.entity';
import { UserResponseEntity } from './entities/user-response.entity';
import { TokenPairEntity } from './entities/token-pair.entity';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { RefreshTokenUser } from './decorators/refresh-token-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new candidate account and send an email verification code' })
  @ApiCreatedResponseData(UserResponseEntity, { description: 'Account created, verification code sent' })
  @ResponseMessage('Account created. Please verify your email using the code we sent you.')
  register(
    @Body() dto: RegisterDto,
    @ClientInfo() clientInfo: RequestClientInfo,
  ): Promise<UserResponseEntity> {
    return this.authService.register(dto, clientInfo);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate with email and password' })
  @ApiOkResponseData(AuthResponseEntity, { description: 'Login successful' })
  @ResponseMessage('Login successful')
  login(
    @Body() dto: LoginDto,
    @ClientInfo() clientInfo: RequestClientInfo,
  ): Promise<AuthResponseEntity> {
    return this.authService.login(dto, clientInfo);
  }

  @Public()
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rotate access and refresh tokens using a valid refresh token' })
  @ApiOkResponseData(TokenPairEntity, { description: 'Tokens refreshed successfully' })
  @ResponseMessage('Tokens refreshed successfully')
  refresh(
    @RefreshTokenUser() user: { sub: string; refreshToken: string },
    @ClientInfo() clientInfo: RequestClientInfo,
  ): Promise<TokenPairEntity> {
    return this.authService.refreshTokens(user.sub, user.refreshToken, clientInfo);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke the current refresh token' })
  @ResponseMessage('Logged out successfully')
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @ClientInfo() clientInfo: RequestClientInfo,
  ): Promise<null> {
    await this.authService.logout(user.id, clientInfo);
    return null;
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the currently authenticated user profile' })
  @ApiOkResponseData(UserResponseEntity, { description: 'Current user profile' })
  @ResponseMessage('Current user retrieved successfully')
  getMe(@CurrentUser() user: AuthenticatedUser): Promise<UserResponseEntity> {
    return this.authService.getMe(user.id);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change the current user password' })
  @ResponseMessage('Password changed successfully')
  async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
    @ClientInfo() clientInfo: RequestClientInfo,
  ): Promise<null> {
    await this.authService.changePassword(user.id, dto, clientInfo);
    return null;
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify email address using the OTP sent at registration' })
  @ApiOkResponseData(AuthResponseEntity, { description: 'Email verified, session started' })
  @ResponseMessage('Email verified successfully')
  verifyEmail(
    @Body() dto: VerifyEmailDto,
    @ClientInfo() clientInfo: RequestClientInfo,
  ): Promise<AuthResponseEntity> {
    return this.authService.verifyEmail(dto, clientInfo);
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('resend-verification-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend the email verification code' })
  @ResponseMessage('If an account with this email exists and is not yet verified, a new code has been sent')
  async resendVerificationOtp(@Body() dto: ResendVerificationOtpDto): Promise<null> {
    await this.authService.resendVerificationOtp(dto);
    return null;
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a password reset code' })
  @ResponseMessage('If an account with this email exists, a password reset code has been sent')
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<null> {
    await this.authService.forgotPassword(dto);
    return null;
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password using a valid password reset code' })
  @ResponseMessage('Password reset successfully')
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @ClientInfo() clientInfo: RequestClientInfo,
  ): Promise<null> {
    await this.authService.resetPassword(dto, clientInfo);
    return null;
  }
}
