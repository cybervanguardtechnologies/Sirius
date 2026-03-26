import { Controller, Get, Post, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ImportService } from './import.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Importação')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('import')
export class ImportController {
  constructor(private svc: ImportService) {}

  @Get('batches')
  @Roles('super_admin', 'admin', 'analista')
  @ApiOperation({ summary: 'Listar lotes de importação' })
  findAll(@Query() filters: any, @CurrentUser() user: any) {
    return this.svc.findAll(user.tenantId, filters, user);
  }

  @Get('batches/:id')
  @Roles('super_admin', 'admin', 'analista')
  @ApiOperation({ summary: 'Status de um lote de importação' })
  getStatus(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.getStatus(user.tenantId, id, user);
  }

  @Post('batches')
  @Roles('super_admin', 'admin', 'analista')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar novo lote de importação' })
  createBatch(@Body() dto: any, @CurrentUser() user: any) {
    return this.svc.createBatch(user.tenantId, dto, user);
  }
}
