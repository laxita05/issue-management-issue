// src/common/guards/tenant.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const organizationId = request.headers['x-organization-id'];
    const userId = request.headers['x-user-id'];

    if (!organizationId || !userId) {
      throw new ForbiddenException('Organization ID and User ID are required');
    }

    // Verify user belongs to the organization
    const user = await this.prisma.user.findUnique({
      where: { id: userId, organizationId },
    });

    if (!user) {
      throw new ForbiddenException('User does not belong to the specified organization');
    }

    // Attach verified organization ID to request
    request.verifiedOrganizationId = organizationId;
    request.userId = userId;
    request.userRole = user.role;

    return true;
  }
}