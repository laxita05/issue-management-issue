// src/issues/issues.service.ts
import { Injectable, ForbiddenException, NotFoundException, Inject, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIssueDto } from './dto/create-issue.dto';
import { UpdateIssueDto, IssueStatus } from './dto/update-issue.dto';

@Injectable({ scope: Scope.REQUEST })
export class IssuesService {
  private organizationId: string;
  private userId: string;
  private userRole: 'ADMIN' | 'MEMBER';

  constructor(
    private prisma: PrismaService,
    @Inject(REQUEST) private request: any,
  ) {
    // Extract tenant context from request (set by TenantGuard)
    this.organizationId = request.verifiedOrganizationId;
    this.userId = request.userId;
    this.userRole = request.userRole;
  }

  async create(createIssueDto: CreateIssueDto) {
    // Verify assignee belongs to same organization
    if (createIssueDto.assigneeId) {
      await this.verifyUserBelongsToOrganization(createIssueDto.assigneeId);
    }

    return this.prisma.issue.create({
      data: {
        ...createIssueDto,
        reporterId: this.userId,
        organizationId: this.organizationId,
      },
    });
  }

  async findAll() {
    return this.prisma.issue.findMany({
      where: {
        organizationId: this.organizationId,
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true },
        },
        reporter: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const issue = await this.prisma.issue.findFirst({
      where: {
        id,
        organizationId: this.organizationId,
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true },
        },
        reporter: {
          select: { id: true, name: true, email: true },
        },
        activities: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!issue) {
      throw new NotFoundException(`Issue with ID ${id} not found`);
    }

    return issue;
  }

  async update(id: string, updateIssueDto: UpdateIssueDto) {
    const issue = await this.findOne(id);

    // Check authorization for specific fields
    if (updateIssueDto.status || updateIssueDto.assigneeId) {
      if (this.userRole !== 'ADMIN') {
        throw new ForbiddenException('Only ADMIN users can update status or assignee');
      }
    }

    const changes: { field: string; oldValue: string; newValue: string }[] = [];

    // Track status changes for activity log
    if (updateIssueDto.status && updateIssueDto.status !== issue.status) {
      changes.push({
        field: 'status',
        oldValue: issue.status,
        newValue: updateIssueDto.status,
      });
    }

    // Track assignee changes for activity log
    if (updateIssueDto.assigneeId && updateIssueDto.assigneeId !== issue.assigneeId) {
      await this.verifyUserBelongsToOrganization(updateIssueDto.assigneeId);
      changes.push({
        field: 'assignee',
        oldValue: issue.assigneeId || 'Unassigned',
        newValue: updateIssueDto.assigneeId,
      });
    }

    // Update the issue
    const updatedIssue = await this.prisma.issue.update({
      where: { id },
      data: updateIssueDto,
    });

    // Create activity records for changes
    if (changes.length > 0) {
      await this.prisma.activity.createMany({
        data: changes.map(change => ({
          issueId: id,
          field: change.field,
          oldValue: change.oldValue,
          newValue: change.newValue,
          performedBy: this.userId,
        })),
      });
    }

    return updatedIssue;
  }

  async remove(id: string) {
    // Only ADMIN can delete
    if (this.userRole !== 'ADMIN') {
      throw new ForbiddenException('Only ADMIN users can delete issues');
    }

    await this.findOne(id); // Verify issue exists and belongs to organization

    return this.prisma.issue.delete({
      where: { id },
    });
  }

  private async verifyUserBelongsToOrganization(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
        organizationId: this.organizationId,
      },
    });

    if (!user) {
      throw new ForbiddenException(`User ${userId} does not belong to your organization`);
    }
  }
}