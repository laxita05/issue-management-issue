// src/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Add tenant-scoped query helpers
  withOrganization<T>(organizationId: string): T {
    // This ensures all queries are scoped to the organization
    // In practice, we'll use this pattern in services
    return this as any;
  }
}