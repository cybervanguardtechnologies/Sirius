import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll(tenantId: string, filters: any, actor: any) {
    const { type, status, page = 1, limit = 25, sort_by = 'created_at', sort_order = 'desc' } = filters;

    const where: any = {
      tenant_id: tenantId,
      ...(type && { type }),
      ...(status && { status }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.reports.findMany({
        where,
        orderBy: { [sort_by]: sort_order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.reports.count({ where }),
    ]);

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'RELATORIOS',
      ipAddress: actor.ip,
    });

    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string, actor: any) {
    const report = await this.prisma.reports.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!report) throw new NotFoundException('Relatório não encontrado');

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'RELATORIOS',
      entityId: id, entityType: 'report',
      ipAddress: actor.ip,
    });

    return report;
  }

  async generate(tenantId: string, dto: any, actor: any) {
    const report = await this.prisma.reports.create({
      data: {
        tenant_id: tenantId,
        type: dto.type,
        title: dto.title ?? `Relatório ${dto.type} - ${new Date().toLocaleDateString('pt-BR')}`,
        parameters: dto.parameters ?? {},
        status: 'GERANDO',
        requested_by: actor.id,
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'CRIAR', module: 'RELATORIOS',
      entityId: report.id, entityType: 'report',
      metadata: { type: dto.type },
      ipAddress: actor.ip,
    });

    // In a real implementation, this would trigger async report generation
    // For now, we mark it as ready immediately
    await this.prisma.reports.update({
      where: { id: report.id },
      data: { status: 'PRONTO', generated_at: new Date() },
    });

    return report;
  }

  async getKycSummaryReport(tenantId: string, filters: any) {
    const { date_from, date_to } = filters;
    const dateFrom = date_from && /^\d{4}-\d{2}-\d{2}/.test(date_from) ? date_from : null;
    const dateTo = date_to && /^\d{4}-\d{2}-\d{2}/.test(date_to) ? date_to : null;

    const summary = await this.prisma.$queryRaw<any[]>`
      SELECT p.status, p.risk_level, COUNT(*)::int as count,
        COUNT(CASE WHEN p.type = 'PF' THEN 1 END)::int as pf_count,
        COUNT(CASE WHEN p.type = 'PJ' THEN 1 END)::int as pj_count
      FROM persons p
      WHERE p.tenant_id = ${tenantId}::uuid AND p.module = 'KYC' AND p.deleted_at IS NULL
        AND (${dateFrom}::timestamptz IS NULL OR p.created_at >= ${dateFrom}::timestamptz)
        AND (${dateTo}::timestamptz IS NULL OR p.created_at <= ${dateTo}::timestamptz)
      GROUP BY p.status, p.risk_level
      ORDER BY p.status, p.risk_level
    `;

    const totals = await this.prisma.$queryRaw<any[]>`
      SELECT COUNT(*)::int as total,
        COUNT(CASE WHEN p.status = 'APROVADO' THEN 1 END)::int as approved,
        COUNT(CASE WHEN p.status = 'REPROVADO' THEN 1 END)::int as rejected,
        COUNT(CASE WHEN p.status IN ('PENDENTE_APROVACAO', 'EM_ANALISE') THEN 1 END)::int as pending,
        AVG(EXTRACT(EPOCH FROM (p.approved_at - p.created_at)) / 3600) as avg_processing_hours
      FROM persons p
      WHERE p.tenant_id = ${tenantId}::uuid AND p.module = 'KYC' AND p.deleted_at IS NULL
        AND (${dateFrom}::timestamptz IS NULL OR p.created_at >= ${dateFrom}::timestamptz)
        AND (${dateTo}::timestamptz IS NULL OR p.created_at <= ${dateTo}::timestamptz)
    `;

    return {
      summary,
      totals: totals[0] ?? {},
      generated_at: new Date().toISOString(),
    };
  }

  async getRiskReport(tenantId: string) {
    const riskDistribution = await this.prisma.persons.groupBy({
      by: ['risk_level', 'module'],
      where: { tenant_id: tenantId, deleted_at: null },
      _count: true,
    });

    const highRiskEntities = await this.prisma.persons.findMany({
      where: { tenant_id: tenantId, deleted_at: null, risk_level: { in: ['ALTO', 'CRITICO'] } },
      include: {
        persons_pf: { select: { nome_completo: true, cpf: true } },
        persons_pj: { select: { razao_social: true, cnpj: true } },
      },
      orderBy: { risk_score: 'desc' },
      take: 50,
    });

    return {
      distribution: riskDistribution,
      high_risk_entities: highRiskEntities,
      generated_at: new Date().toISOString(),
    };
  }

  async getAuditReport(tenantId: string, filters: any) {
    const { date_from, date_to } = filters;
    const dateFrom = date_from && /^\d{4}-\d{2}-\d{2}/.test(date_from) ? date_from : null;
    const dateTo = date_to && /^\d{4}-\d{2}-\d{2}/.test(date_to) ? date_to : null;

    const actionSummary = await this.prisma.$queryRaw<any[]>`
      SELECT action, module, COUNT(*)::int as count
      FROM audit_logs
      WHERE tenant_id = ${tenantId}::uuid
        AND (${dateFrom}::timestamptz IS NULL OR created_at >= ${dateFrom}::timestamptz)
        AND (${dateTo}::timestamptz IS NULL OR created_at <= ${dateTo}::timestamptz)
      GROUP BY action, module ORDER BY count DESC
    `;

    const userActivity = await this.prisma.$queryRaw<any[]>`
      SELECT actor_email, COUNT(*)::int as count, COUNT(DISTINCT action)::int as distinct_actions
      FROM audit_logs
      WHERE tenant_id = ${tenantId}::uuid AND actor_email IS NOT NULL
        AND (${dateFrom}::timestamptz IS NULL OR created_at >= ${dateFrom}::timestamptz)
        AND (${dateTo}::timestamptz IS NULL OR created_at <= ${dateTo}::timestamptz)
      GROUP BY actor_email ORDER BY count DESC LIMIT 20
    `;

    return {
      action_summary: actionSummary,
      user_activity: userActivity,
      generated_at: new Date().toISOString(),
    };
  }
}
