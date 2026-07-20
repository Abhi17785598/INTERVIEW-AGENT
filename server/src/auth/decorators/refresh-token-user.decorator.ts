import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { RefreshTokenRequestUser } from '../interfaces/jwt-payload.interface';

export const RefreshTokenUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RefreshTokenRequestUser => {
    const request = ctx
      .switchToHttp()
      .getRequest<Request & { user: RefreshTokenRequestUser }>();
    return request.user;
  },
);
