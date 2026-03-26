import { Controller, Get, Post, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Relatórios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private svc: ReportsService) {}

  @Get()
  @Roles('super_admin', 'admin', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Listar relatórios gerados' })
  findAll(@Query() filters: any, @CurrentUser() user: any) {
    return this.svc.findAll(user.tenantId, filters, user);
  }

  @Get('kyc-summary')
  @Roles('super_admin', 'admin', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Relatório resumo KYC' })
  kycSummary(@Query() filters: any, @CurrentUser() user: any) {
    return this.svc.getKycSummaryReport(user.tenantId, filters);
  }

  @Get('risk')
  @Roles('super_admin', 'admin', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Relatório de risco' })
  riskReport(@CurrentUser() user: any) {
    return this.svc.getRiskReport(user.tenantId);
  }

  @Get('audit')
  @Roles('super_admin', 'admin', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Relatório de auditoria' })
  auditReport(@Query() filters: any, @CurrentUser() user: any) {
    return this.svc.getAuditReport(user.tenantId, filters);
  }

  @Get(':id')
  @Roles('super_admin', 'admin', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Detalhe de um relatório' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.findOne(user.tenantId, id, user);
  }

  @Post('generate')
  @Roles('super_admin', 'admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Gerar novo relatório' })
  generate(@Body() dto: any, @CurrentUser() user: any) {
    return this.svc.generate(user.tenantId, dto, user);
  }
}
