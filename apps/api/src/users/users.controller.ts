import { Controller, Get, Post, Put, Patch, Param, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Usuários')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private svc: UsersService) {}

  @Get()
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Listar usuários do tenant' })
  findAll(@Query() filters: any, @CurrentUser() user: any) {
    return this.svc.findAll(user.tenantId, filters, user);
  }

  @Get(':id')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Detalhe de um usuário' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.findOne(user.tenantId, id, user);
  }

  @Post()
  @Roles('super_admin', 'admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar novo usuário' })
  create(@Body() dto: any, @CurrentUser() user: any) {
    return this.svc.create(user.tenantId, dto, user);
  }

  @Put(':id')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Atualizar usuário' })
  update(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: any) {
    return this.svc.update(user.tenantId, id, dto, user);
  }

  @Patch(':id/deactivate')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Desativar usuário' })
  deactivate(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.deactivate(user.tenantId, id, user);
  }

  @Patch(':id/unlock')
  @Roles('super_admin', 'admin')
  @ApiOperation({ summary: 'Desbloquear conta de usuário' })
  unlock(@Param('id') id: string, @CurrentUser() user: any) {
    return this.svc.unlock(user.tenantId, id, user);
  }
}
