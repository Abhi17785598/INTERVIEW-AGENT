import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface RequestClientInfo {
  ipAddress?: string;
  userAgent?: string;
}

export const ClientInfo = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestClientInfo => {
    const request = ctx.switchToHttp().getRequest<Request>();
    return {
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
    };
  },
);
