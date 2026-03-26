import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private svc: DashboardService) {}

  @Get('stats')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Estatísticas gerais do dashboard' })
  getStats(@CurrentUser() user: any) {
    return this.svc.getStats(user.tenantId, user);
  }

  @Get('kpis')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'KPIs de performance' })
  getKpis(@Query('period') period: string, @CurrentUser() user: any) {
    return this.svc.getKpis(user.tenantId, period, user);
  }
}
