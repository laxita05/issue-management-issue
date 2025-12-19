// src/common/decorators/user-context.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface UserContext {
  userId: string;
  organizationId: string;
  role: 'ADMIN' | 'MEMBER';
}

export const UserContext = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserContext => {
    const request = ctx.switchToHttp().getRequest();
    
    // Mock user data from headers (in real app, this would come from JWT)
    return {
      userId: request.headers['x-user-id'] || 'mock-user-id',
      organizationId: request.headers['x-organization-id'] || 'mock-org-id',
      role: (request.headers['x-user-role'] as 'ADMIN' | 'MEMBER') || 'MEMBER',
    };
  },
);