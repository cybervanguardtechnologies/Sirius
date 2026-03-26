import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async getStats(tenantId: string, actor: any) {
    const [
      totalKyc,
      kycByStatus,
      kycByRisk,
      totalKye,
      kyeByStatus,
      totalKys,
      kysByStatus,
      pendingApprovals,
      recentAuditLogs,
    ] = await Promise.all([
      this.prisma.persons.count({ where: { tenant_id: tenantId, module: 'KYC', deleted_at: null } }),
      this.prisma.persons.groupBy({ by: ['status'], where: { tenant_id: tenantId, module: 'KYC', deleted_at: null }, _count: true }),
      this.prisma.persons.groupBy({ by: ['risk_level'], where: { tenant_id: tenantId, module: 'KYC', deleted_at: null }, _count: true }),
      this.prisma.employees.count({ where: { tenant_id: tenantId, deleted_at: null } }),
      this.prisma.employees.groupBy({ by: ['status'], where: { tenant_id: tenantId, deleted_at: null }, _count: true }),
      this.prisma.suppliers.count({ where: { tenant_id: tenantId, deleted_at: null } }),
      this.prisma.suppliers.groupBy({ by: ['status'], where: { tenant_id: tenantId, deleted_at: null }, _count: true }),
      this.prisma.persons.count({ where: { tenant_id: tenantId, deleted_at: null, status: { in: ['PENDENTE_APROVACAO', 'EM_ANALISE'] } } }),
      this.prisma.$queryRaw<any[]>`
        SELECT action, COUNT(*)::int as count FROM audit_logs
        WHERE tenant_id = ${tenantId}::uuid AND created_at >= NOW() - INTERVAL '7 days'
        GROUP BY action ORDER BY count DESC LIMIT 10
      `,
    ]);

    const kycStatusMap = Object.fromEntries(kycByStatus.map((s: any) => [s.status, s._count]));
    const kycRiskMap = Object.fromEntries(kycByRisk.map((r: any) => [r.risk_level, r._count]));
    const kyeStatusMap = Object.fromEntries(kyeByStatus.map((s: any) => [s.status, s._count]));
    const kysStatusMap = Object.fromEntries(kysByStatus.map((s: any) => [s.status, s._count]));

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'DASHBOARD',
      ipAddress: actor.ip,
    });

    return {
      kyc: { total: totalKyc, by_status: kycStatusMap, by_risk: kycRiskMap },
      kye: { total: totalKye, by_status: kyeStatusMap },
      kys: { total: totalKys, by_status: kysStatusMap },
      pending_approvals: pendingApprovals,
      recent_activity: recentAuditLogs,
    };
  }

  async getKpis(tenantId: string, period: string = '30d', actor: any) {
    const days = parseInt(period) || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [newRecords, approvedRecords, rejectedRecords, avgProcessingTime] = await Promise.all([
      this.prisma.persons.count({ where: { tenant_id: tenantId, module: 'KYC', deleted_at: null, created_at: { gte: since } } }),
      this.prisma.persons.count({ where: { tenant_id: tenantId, module: 'KYC', deleted_at: null, status: 'APROVADO', approved_at: { gte: since } } }),
      this.prisma.persons.count({ where: { tenant_id: tenantId, module: 'KYC', deleted_at: null, status: 'REPROVADO', updated_at: { gte: since } } }),
      this.prisma.$queryRaw<any[]>`
        SELECT AVG(EXTRACT(EPOCH FROM (approved_at - created_at)) / 3600) as avg_hours
        FROM persons WHERE tenant_id = ${tenantId}::uuid AND module = 'KYC'
        AND approved_at IS NOT NULL AND created_at >= ${since}::timestamptz
      `,
    ]);

    return {
      period: `${days}d`,
      new_records: newRecords,
      approved: approvedRecords,
      rejected: rejectedRecords,
      approval_rate: newRecords > 0 ? Math.round((approvedRecords / newRecords) * 100) : 0,
      avg_processing_hours: Math.round(avgProcessingTime[0]?.avg_hours ?? 0),
    };
  }
}
