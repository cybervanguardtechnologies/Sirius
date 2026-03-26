import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async getTenantSettings(tenantId: string, actor: any) {
    const tenant = await this.prisma.tenants.findUnique({
      where: { id: tenantId },
      select: {
        id: true, name: true, slug: true, cnpj: true,
        plan: true, is_active: true, settings: true, created_at: true,
      },
    });
    if (!tenant) throw new NotFoundException('Tenant não encontrado');

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'CONFIGURACOES',
      ipAddress: actor.ip,
    });

    return tenant;
  }

  async updateTenantSettings(tenantId: string, dto: any, actor: any) {
    const tenant = await this.prisma.tenants.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant não encontrado');

    const updated = await this.prisma.tenants.update({
      where: { id: tenantId },
      data: {
        settings: { ...(tenant.settings as any ?? {}), ...dto.settings },
        ...(dto.name && { name: dto.name }),
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'EDITAR', module: 'CONFIGURACOES',
      entityId: tenantId, entityType: 'tenant',
      metadata: { updated_fields: Object.keys(dto) },
      ipAddress: actor.ip,
    });

    return updated;
  }

  async getRoles(tenantId: string) {
    return this.prisma.roles.findMany({
      where: { tenant_id: tenantId },
      select: { id: true, name: true, label: true, permissions: true, is_system: true },
      orderBy: { name: 'asc' },
    });
  }

  async getWorkflows(tenantId: string, actor: any) {
    const workflows = await this.prisma.workflows.findMany({
      where: { tenant_id: tenantId },
      include: { steps: { orderBy: { order: 'asc' } } },
      orderBy: { entity_type: 'asc' },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'CONFIGURACOES',
      purpose: 'Consulta de workflows',
      ipAddress: actor.ip,
    });

    return workflows;
  }

  async updateWorkflow(tenantId: string, workflowId: string, dto: any, actor: any) {
    const workflow = await this.prisma.workflows.findFirst({
      where: { id: workflowId, tenant_id: tenantId },
    });
    if (!workflow) throw new NotFoundException('Workflow não encontrado');

    const updated = await this.prisma.workflows.update({
      where: { id: workflowId },
      data: {
        name: dto.name ?? workflow.name,
        is_active: dto.is_active ?? workflow.is_active,
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'EDITAR', module: 'CONFIGURACOES',
      entityId: workflowId, entityType: 'workflow',
      ipAddress: actor.ip,
    });

    return updated;
  }
}
