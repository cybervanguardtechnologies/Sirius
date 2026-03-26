import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll(tenantId: string, filters: any, actor: any) {
    const { type, severity, is_read, page = 1, limit = 25, sort_by = 'created_at', sort_order = 'desc' } = filters;

    const where: any = {
      tenant_id: tenantId,
      ...(type && { type }),
      ...(severity && { severity }),
      ...(is_read !== undefined && { is_read: is_read === 'true' }),
    };

    if (actor.role !== 'super_admin' && actor.role !== 'admin') {
      where.OR = [
        { target_user_id: actor.id },
        { target_role: { in: actor.roles } },
        { target_user_id: null, target_role: null },
      ];
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.alerts.findMany({
        where,
        orderBy: { [sort_by]: sort_order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.alerts.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string) {
    const alert = await this.prisma.alerts.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!alert) throw new NotFoundException('Alerta não encontrado');
    return alert;
  }

  async markAsRead(tenantId: string, id: string, actor: any) {
    const alert = await this.prisma.alerts.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!alert) throw new NotFoundException('Alerta não encontrado');

    return this.prisma.alerts.update({
      where: { id },
      data: { is_read: true, read_at: new Date(), read_by: actor.id },
    });
  }

  async markAllAsRead(tenantId: string, actor: any) {
    const where: any = { tenant_id: tenantId, is_read: false };
    if (actor.role !== 'super_admin' && actor.role !== 'admin') {
      where.OR = [
        { target_user_id: actor.id },
        { target_role: { in: actor.roles } },
        { target_user_id: null, target_role: null },
      ];
    }

    const result = await this.prisma.alerts.updateMany({
      where,
      data: { is_read: true, read_at: new Date(), read_by: actor.id },
    });

    return { updated: result.count };
  }

  async create(tenantId: string, dto: any) {
    return this.prisma.alerts.create({
      data: {
        tenant_id: tenantId,
        type: dto.type,
        severity: dto.severity ?? 'INFO',
        title: dto.title,
        message: dto.message,
        entity_id: dto.entity_id,
        entity_type: dto.entity_type,
        target_user_id: dto.target_user_id,
        target_role: dto.target_role,
        action_url: dto.action_url,
      },
    });
  }

  async getUnreadCount(tenantId: string, actor: any) {
    const where: any = { tenant_id: tenantId, is_read: false };
    if (actor.role !== 'super_admin' && actor.role !== 'admin') {
      where.OR = [
        { target_user_id: actor.id },
        { target_role: { in: actor.roles } },
        { target_user_id: null, target_role: null },
      ];
    }

    const count = await this.prisma.alerts.count({ where });
    return { unread: count };
  }
}
