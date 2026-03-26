import { Controller, Get, Post, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { KyeService } from './kye.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('KYE - Colaboradores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('kye/employees')
export class KyeController {
  constructor(private svc: KyeService) {}

  @Get()
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Listar colaboradores' })
  findAll(@Query() filters: any, @CurrentUser() user: any) { return this.svc.findAll(user.tenantId, filters, user); }

  @Get(':id')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  findOne(@Param('id') id: string, @CurrentUser() user: any) { return this.svc.findOne(user.tenantId, id, user); }

  @Post()
  @Roles('super_admin', 'admin', 'analista')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar colaborador' })
  create(@Body() dto: any, @CurrentUser() user: any) { return this.svc.create(user.tenantId, dto, user); }

  @Post(':id/approve')
  @Roles('super_admin', 'admin', 'aprovador')
  @ApiOperation({ summary: 'Validar colaborador' })
  approve(@Param('id') id: string, @CurrentUser() user: any) { return this.svc.approve(user.tenantId, id, user); }
}
