import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrivacyService } from './privacy.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('LGPD / Privacidade')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('privacy')
export class PrivacyController {
  constructor(private svc: PrivacyService) {}

  @Get('locate')
  @Roles('super_admin', 'admin', 'dpo')
  @ApiOperation({ summary: 'Localizar titular de dados em todas as bases' })
  locateDataSubject(@Query('q') query: string, @CurrentUser() user: any) {
    return this.svc.locateDataSubject(user.tenantId, query, user);
  }

  @Get('consents/:entityId')
  @Roles('super_admin', 'admin', 'dpo', 'auditoria')
  @ApiOperation({ summary: 'Registros de consentimento de uma entidade' })
  getConsents(@Param('entityId') entityId: string, @CurrentUser() user: any) {
    return this.svc.getConsentRecords(user.tenantId, entityId, user);
  }

  @Post('consents/:consentId/revoke')
  @Roles('super_admin', 'admin', 'dpo')
  @ApiOperation({ summary: 'Revogar consentimento' })
  revokeConsent(
    @Param('consentId') consentId: string,
    @Body('reason') reason: string,
    @CurrentUser() user: any,
  ) {
    return this.svc.revokeConsent(user.tenantId, consentId, user, reason);
  }

  @Get('dsr')
  @Roles('super_admin', 'admin', 'dpo')
  @ApiOperation({ summary: 'Listar solicitações de titulares (DSR)' })
  findAllDsrs(@Query() filters: any, @CurrentUser() user: any) {
    return this.svc.findAllDsrs(user.tenantId, filters, user);
  }

  @Post('dsr')
  @Roles('super_admin', 'admin', 'dpo')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar solicitação de titular (DSR)' })
  createDsr(@Body() dto: any, @CurrentUser() user: any) {
    return this.svc.createDsr(user.tenantId, dto, user);
  }

  @Patch('dsr/:id')
  @Roles('super_admin', 'admin', 'dpo')
  @ApiOperation({ summary: 'Atualizar status de DSR' })
  updateDsr(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: any) {
    return this.svc.updateDsr(user.tenantId, id, dto, user);
  }
}
