import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Documentos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private svc: DocumentsService) {}

  @Get('entity/:entityType/:entityId')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Listar documentos de uma entidade' })
  findByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @CurrentUser() user: any,
  ) {
    return this.svc.findByEntity(user.tenantId, entityId, entityType, user);
  }

  @Get('expiring')
  @Roles('super_admin', 'admin', 'analista')
  @ApiOperation({ summary: 'Documentos próximos do vencimento' })
  expiring(@Query('days') days: number, @CurrentUser() user: any) {
    return this.svc.expiringDocuments(user.tenantId, days);
  }

  @Get(':id')
  @Roles('super_admin', 'admin', 'analista', 'aprovador', 'leitura', 'auditoria', 'dpo')
  @ApiOperation({ summary: 'Detalhe de um documento' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.findOne(user.tenantId, id, user);
  }

  @Post()
  @Roles('super_admin', 'admin', 'analista')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar upload de documento' })
  upload(@Body() dto: any, @CurrentUser() user: any) {
    return this.svc.upload(user.tenantId, dto, user);
  }

  @Patch(':id/status')
  @Roles('super_admin', 'admin', 'aprovador')
  @ApiOperation({ summary: 'Atualizar status de verificação do documento' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: { status: string; notes?: string },
    @CurrentUser() user: any,
  ) {
    return this.svc.updateStatus(user.tenantId, id, dto.status, user, dto.notes);
  }

  @Delete(':id')
  @Roles('super_admin', 'admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Exclusão lógica de documento' })
  remove(
    @Param('id') id: string,
    @Body('justification') justification: string,
    @CurrentUser() user: any,
  ) {
    return this.svc.softDelete(user.tenantId, id, user, justification);
  }
}
