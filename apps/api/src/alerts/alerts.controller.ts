import { Controller, Get, Post, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Alertas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('alerts')
export class AlertsController {
  constructor(private svc: AlertsService) {}

  @Get()
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Listar alertas e notificações' })
  findAll(@Query() filters: any, @CurrentUser() user: any) {
    return this.svc.findAll(user.tenantId, filters, user);
  }

  @Get('unread-count')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Contador de alertas não lidos' })
  unreadCount(@CurrentUser() user: any) {
    return this.svc.getUnreadCount(user.tenantId, user);
  }

  @Get(':id')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Detalhe de um alerta' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.findOne(user.tenantId, id);
  }

  @Patch(':id/read')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Marcar alerta como lido' })
  markAsRead(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.markAsRead(user.tenantId, id, user);
  }

  @Post('mark-all-read')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Marcar todos alertas como lidos' })
  markAllAsRead(@CurrentUser() user: any) {
    return this.svc.markAllAsRead(user.tenantId, user);
  }
}
