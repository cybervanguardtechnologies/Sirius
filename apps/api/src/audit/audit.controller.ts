import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('audit/logs')
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  @Roles('super_admin', 'admin', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Consultar trilha de auditoria' })
  findAll(@Query() filters: any, @CurrentUser() user: any) {
    return this.auditService.findAll(user.tenantId, filters);
  }
}
