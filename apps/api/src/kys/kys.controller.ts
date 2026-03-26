import { Controller, Get, Post, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { KysService } from './kys.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('KYS - Fornecedores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('kys/suppliers')
export class KysController {
  constructor(private svc: KysService) {}

  @Get()
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Listar fornecedores' })
  findAll(@Query() filters: any, @CurrentUser() user: any) { return this.svc.findAll(user.tenantId, filters, user); }

  @Get('expiring-docs')
  @Roles('super_admin', 'admin', 'analista')
  @ApiOperation({ summary: 'Fornecedores com documentos próximos do vencimento' })
  expiringDocs(@Query('days') days: number, @CurrentUser() user: any) { return this.svc.expiringDocs(user.tenantId, days); }

  @Get(':id')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  findOne(@Param('id') id: string, @CurrentUser() user: any) { return this.svc.findOne(user.tenantId, id, user); }

  @Post()
  @Roles('super_admin', 'admin', 'analista')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar fornecedor' })
  create(@Body() dto: any, @CurrentUser() user: any) { return this.svc.create(user.tenantId, dto, user); }

  @Post(':id/homologate')
  @Roles('super_admin', 'admin', 'aprovador')
  @ApiOperation({ summary: 'Homologar fornecedor' })
  homologate(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: any) { return this.svc.homologate(user.tenantId, id, user, dto?.notes); }
}
