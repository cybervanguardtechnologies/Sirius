import { Controller, Get, Put, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Configurações')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  constructor(private svc: SettingsService) {}

  @Get('tenant')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Obter configurações do tenant' })
  getTenantSettings(@CurrentUser() user: any) {
    return this.svc.getTenantSettings(user.tenantId, user);
  }

  @Put('tenant')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Atualizar configurações do tenant' })
  updateTenantSettings(@Body() dto: any, @CurrentUser() user: any) {
    return this.svc.updateTenantSettings(user.tenantId, dto, user);
  }

  @Get('roles')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Listar perfis de acesso disponíveis' })
  getRoles(@CurrentUser() user: any) {
    return this.svc.getRoles(user.tenantId);
  }

  @Get('workflows')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Listar workflows configurados' })
  getWorkflows(@CurrentUser() user: any) {
    return this.svc.getWorkflows(user.tenantId, user);
  }

  @Patch('workflows/:id')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Atualizar workflow' })
  updateWorkflow(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: any) {
    return this.svc.updateWorkflow(user.tenantId, id, dto, user);
  }
}
