// src/issues/dto/update-issue.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateIssueDto, IssuePriority } from './create-issue.dto';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum IssueStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export class UpdateIssueDto extends PartialType(CreateIssueDto) {
  @IsOptional()
  @IsEnum(IssueStatus)
  status?: IssueStatus;

  @IsOptional()
  @IsString()
  assigneeId?: string;
}