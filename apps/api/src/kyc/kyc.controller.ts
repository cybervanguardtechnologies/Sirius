import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, HttpCode, HttpStatus, Put } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { KycService } from './kyc.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('KYC - Clientes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('kyc/customers')
export class KycController {
  constructor(private svc: KycService) {}

  @Get()
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Listar clientes com filtros e paginação' })
  findAll(@Query() filters: any, @CurrentUser() user: any) { return this.svc.findAll(user.tenantId, filters, user); }

  @Get(':id')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Detalhe de um cliente' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) { return this.svc.findOne(user.tenantId, id, user); }

  @Post()
  @Roles('super_admin', 'admin', 'analista')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar novo cadastro KYC' })
  create(@Body() dto: any, @CurrentUser() user: any) { return this.svc.create(user.tenantId, dto, user); }

  @Post(':id/approve')
  @Roles('super_admin', 'admin', 'aprovador')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Aprovar cadastro' })
  approve(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: any) { return this.svc.approve(user.tenantId, id, dto, user); }

  @Post(':id/reject')
  @Roles('super_admin', 'admin', 'aprovador')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reprovar cadastro' })
  reject(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: any) { return this.svc.reject(user.tenantId, id, dto, user); }

  @Put(':id/risk')
  @Roles('super_admin', 'admin', 'analista')
  @ApiOperation({ summary: 'Atualizar score de risco' })
  updateRisk(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: any) { return this.svc.updateRisk(user.tenantId, id, dto, user); }

  @Delete(':id')
  @Roles('super_admin', 'admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Exclusão lógica' })
  remove(@Param('id') id: string, @Body('justification') justification: string, @CurrentUser() user: any) { return this.svc.softDelete(user.tenantId, id, user, justification); }
}
