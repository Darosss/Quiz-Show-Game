import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Socket } from 'socket.io';
import { WsException } from '@nestjs/websockets';
import { RolesUser, UserTokenInfo } from 'src/shared';
import { ROLES_KEY } from './decorators';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RolesUser[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles) {
      return true;
    }

    const isWs = context.getType() === 'ws';
    const user = isWs
      ? (context.switchToWs().getClient<Socket>().data?.user as
          | UserTokenInfo
          | undefined)
      : context.switchToHttp().getRequest().user;
    const access = requiredRoles.some((role) => user?.roles?.includes(role));

    if (!access) {
      if (isWs) throw new WsException('Forbidden resource');
      throw new ForbiddenException('You do not have permissions');
    }

    return true;
  }
}
