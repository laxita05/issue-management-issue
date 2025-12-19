// src/common/guards/authorization.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserContext } from '../decorators/user-context.decorator';

export const ROLES_KEY = 'roles';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<'ADMIN' | 'MEMBER' | null>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no roles are required, allow access
    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: UserContext = {
      userId: request.headers['x-user-id'],
      organizationId: request.headers['x-organization-id'],
      role: request.headers['x-user-role'] as 'ADMIN' | 'MEMBER',
    };

    // Check if user has required role
    if (user.role !== requiredRoles) {
      throw new ForbiddenException(`Insufficient permissions. Required role: ${requiredRoles}`);
    }

    return true;
  }
}