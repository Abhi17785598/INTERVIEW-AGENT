import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OtpPurpose, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { BCRYPT_SALT_ROUNDS } from '../common/constants/security.constants';
import { IMailService, MAIL_SERVICE } from '../mail/mail.interface';
import {
  buildEmailVerificationOtpEmail,
  buildPasswordResetOtpEmail,
} from '../mail/templates/otp-email.template';

const OTP_MIN = 100000;
const OTP_MAX = 1000000; // exclusive upper bound for randomInt

@Injectable()
export class OtpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @Inject(MAIL_SERVICE) private readonly mailService: IMailService,
  ) {}

  async generateAndSend(user: User, purpose: OtpPurpose): Promise<void> {
    const expiryMinutes = this.configService.get<number>('security.otpExpiryMinutes') ?? 10;
    const code = randomInt(OTP_MIN, OTP_MAX).toString();
    const codeHash = await bcrypt.hash(code, BCRYPT_SALT_ROUNDS);
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    await this.prisma.$transaction([
      this.prisma.otp.updateMany({
        where: { userId: user.id, purpose, consumedAt: null },
        data: { consumedAt: new Date() },
      }),
      this.prisma.otp.create({
        data: { userId: user.id, purpose, codeHash, expiresAt },
      }),
    ]);

    const content =
      purpose === OtpPurpose.EMAIL_VERIFICATION
        ? buildEmailVerificationOtpEmail(code, expiryMinutes)
        : buildPasswordResetOtpEmail(code, expiryMinutes);

    await this.mailService.sendMail({ to: user.email, ...content });
  }

  async verify(userId: string, purpose: OtpPurpose, code: string): Promise<void> {
    const candidate = await this.prisma.otp.findFirst({
      where: { userId, purpose, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    const isValid = candidate ? await bcrypt.compare(code, candidate.codeHash) : false;

    if (!candidate || !isValid) {
      throw new BadRequestException('Invalid or expired code');
    }

    await this.prisma.otp.update({
      where: { id: candidate.id },
      data: { consumedAt: new Date() },
    });
  }
}
