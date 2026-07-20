import { Injectable, Logger } from '@nestjs/common';
import { AuthEventType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface RecordAuthEventParams {
  eventType: AuthEventType;
  userId?: string;
  email?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Prisma.InputJsonValue;
}

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(private readonly prisma: PrismaService) {}

  async recordAuthEvent(params: RecordAuthEventParams): Promise<void> {
    try {
      await this.prisma.authAuditLog.create({
        data: {
          eventType: params.eventType,
          userId: params.userId,
          email: params.email,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
          metadata: params.metadata,
        },
      });
    } catch (error) {
      // Audit logging must never break the primary auth flow.
      this.logger.error(`Failed to record auth audit event: ${params.eventType}`, error as Error);
    }
  }
}
