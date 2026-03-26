import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll(tenantId: string, filters: any, actor: any) {
    const { q, is_active, role, page = 1, limit = 25, sort_by = 'created_at', sort_order = 'desc' } = filters;

    const where: any = {
      tenant_id: tenantId,
      deleted_at: null,
      ...(is_active !== undefined && { is_active: is_active === 'true' }),
    };

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.user_roles = { some: { role: { name: role } } };
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.users.findMany({
        where,
        select: {
          id: true, name: true, email: true, is_active: true,
          last_login_at: true, created_at: true, mfa_enabled: true,
          user_roles: { include: { role: { select: { name: true, label: true } } } },
        },
        orderBy: { [sort_by]: sort_order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.users.count({ where }),
    ]);

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'USUARIOS',
      ipAddress: actor.ip,
    });

    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string, actor: any) {
    const user = await this.prisma.users.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
      select: {
        id: true, name: true, email: true, is_active: true,
        last_login_at: true, created_at: true, mfa_enabled: true, failed_attempts: true,
        locked_until: true,
        user_roles: { include: { role: { select: { name: true, label: true, permissions: true } } } },
      },
    });
    if (!user) throw new NotFoundException('Usuário não encontrado');

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'USUARIOS',
      entityId: id, entityType: 'user',
      ipAddress: actor.ip,
    });

    return user;
  }

  async create(tenantId: string, dto: any, actor: any) {
    if (!dto.email || !dto.password || !dto.name) {
      throw new BadRequestException('name, email e password são obrigatórios');
    }

    const existing = await this.prisma.users.findFirst({
      where: { email: dto.email, tenant_id: tenantId, deleted_at: null },
    });
    if (existing) throw new ConflictException('Email já cadastrado neste tenant');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.users.create({
      data: {
        tenant_id: tenantId,
        name: dto.name,
        email: dto.email,
        password_hash: passwordHash,
        is_active: dto.is_active ?? true,
      },
    });

    if (dto.roles?.length) {
      const roles = await this.prisma.roles.findMany({
        where: { name: { in: dto.roles }, tenant_id: tenantId },
      });
      for (const role of roles) {
        await this.prisma.user_roles.create({
          data: { user_id: user.id, role_id: role.id },
        });
      }
    }

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'CRIAR', module: 'USUARIOS',
      entityId: user.id, entityType: 'user',
      ipAddress: actor.ip,
    });

    const { ...result } = user;
    return result;
  }

  async update(tenantId: string, id: string, dto: any, actor: any) {
    const user = await this.prisma.users.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });
    if (!user) throw new NotFoundException('Usuário não encontrado');

    const data: any = {};
    if (dto.name) data.name = dto.name;
    if (dto.email) data.email = dto.email;
    if (dto.is_active !== undefined) data.is_active = dto.is_active;
    if (dto.password) data.password_hash = await bcrypt.hash(dto.password, 12);

    const updated = await this.prisma.users.update({ where: { id }, data });

    if (dto.roles) {
      await this.prisma.user_roles.deleteMany({ where: { user_id: id } });
      const roles = await this.prisma.roles.findMany({
        where: { name: { in: dto.roles }, tenant_id: tenantId },
      });
      for (const role of roles) {
        await this.prisma.user_roles.create({
          data: { user_id: id, role_id: role.id },
        });
      }
    }

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'EDITAR', module: 'USUARIOS',
      entityId: id, entityType: 'user',
      ipAddress: actor.ip,
    });

    return updated;
  }

  async deactivate(tenantId: string, id: string, actor: any) {
    const user = await this.prisma.users.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });
    if (!user) throw new NotFoundException('Usuário não encontrado');

    await this.prisma.users.update({ where: { id }, data: { is_active: false } });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'DESATIVAR', module: 'USUARIOS',
      entityId: id, entityType: 'user',
      ipAddress: actor.ip,
    });

    return { success: true };
  }

  async unlock(tenantId: string, id: string, actor: any) {
    const user = await this.prisma.users.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });
    if (!user) throw new NotFoundException('Usuário não encontrado');

    await this.prisma.users.update({
      where: { id },
      data: { locked_until: null, failed_attempts: 0 },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'DESBLOQUEAR', module: 'USUARIOS',
      entityId: id, entityType: 'user',
      ipAddress: actor.ip,
    });

    return { success: true };
  }
}
