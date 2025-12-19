// src/issues/issues.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { IssuesService } from './issues.service';
import { CreateIssueDto } from './dto/create-issue.dto';
import { UpdateIssueDto } from './dto/update-issue.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { AuthorizationGuard, ROLES_KEY } from '../common/guards/authorization.guard';
import { SetMetadata } from '@nestjs/common';

@Controller('issues')
@UseGuards(TenantGuard)
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Post()
  create(@Body() createIssueDto: CreateIssueDto) {
    return this.issuesService.create(createIssueDto);
  }

  @Get()
  findAll() {
    return this.issuesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.issuesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthorizationGuard)
  @SetMetadata(ROLES_KEY, 'ADMIN') // Only ADMIN can update (for status/assignee changes)
  update(@Param('id') id: string, @Body() updateIssueDto: UpdateIssueDto) {
    return this.issuesService.update(id, updateIssueDto);
  }

  @Delete(':id')
  @UseGuards(AuthorizationGuard)
  @SetMetadata(ROLES_KEY, 'ADMIN') // Only ADMIN can delete
  remove(@Param('id') id: string) {
    return this.issuesService.remove(id);
  }
}