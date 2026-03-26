import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { safeSortField, safePagination, safeSortOrder } from '../common/utils/query-safety';

@Injectable()
export class PrivacyService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async locateDataSubject(tenantId: string, query: string, actor: any) {
    const results: any[] = [];

    const persons = await this.prisma.$queryRaw<any[]>`
      SELECT p.id, p.type, 'person' as source,
        COALESCE(pf.nome_completo, pj.razao_social) as name,
        COALESCE(pf.cpf, pj.cnpj) as document_number,
        COALESCE(pf.email, pj.email) as email
      FROM persons p
      LEFT JOIN persons_pf pf ON pf.person_id = p.id
      LEFT JOIN persons_pj pj ON pj.person_id = p.id
      WHERE p.tenant_id = ${tenantId}::uuid AND p.deleted_at IS NULL
      AND (pf.nome_completo ILIKE ${`%${query}%`} OR pf.cpf ILIKE ${`%${query}%`}
        OR pj.razao_social ILIKE ${`%${query}%`} OR pj.cnpj ILIKE ${`%${query}%`}
        OR pf.email ILIKE ${`%${query}%`} OR pj.email ILIKE ${`%${query}%`})
      LIMIT 50
    `;
    results.push(...persons);

    const employees = await this.prisma.employees.findMany({
      where: {
        tenant_id: tenantId, deleted_at: null,
        OR: [
          { nome: { contains: query, mode: 'insensitive' } },
          { cpf: { contains: query } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: { id: true, nome: true, cpf: true, email: true },
      take: 50,
    });
    results.push(...employees.map(e => ({ ...e, source: 'employee' })));

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'LGPD',
      purpose: `Localização de titular: ${query}`,
      ipAddress: actor.ip,
    });

    return results;
  }

  async getConsentRecords(tenantId: string, entityId: string, actor: any) {
    const records = await this.prisma.consent_records.findMany({
      where: { tenant_id: tenantId, entity_id: entityId },
      orderBy: { created_at: 'desc' },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'LGPD',
      entityId, entityType: 'consent',
      ipAddress: actor.ip,
    });

    return records;
  }

  async createDsr(tenantId: string, dto: any, actor: any) {
    const ALLOWED_REQUEST_TYPES = ['ACESSO', 'CORRECAO', 'ELIMINACAO', 'PORTABILIDADE', 'REVOGACAO_CONSENTIMENTO', 'OPOSICAO', 'RESTRICAO', 'ANONIMIZACAO'];
    if (!dto.request_type || !dto.subject_name || !dto.subject_doc) {
      throw new BadRequestException('request_type, subject_name e subject_doc são obrigatórios');
    }
    if (!ALLOWED_REQUEST_TYPES.includes(dto.request_type)) {
      throw new BadRequestException('Tipo de solicitação inválido');
    }

    const dsr = await this.prisma.data_subject_requests.create({
      data: {
        tenant_id: tenantId,
        request_type: dto.request_type,
        subject_name: dto.subject_name,
        subject_email: dto.subject_email,
        subject_document: dto.subject_document,
        description: dto.description,
        status: 'ABERTO',
        requested_by: actor.id,
        due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'CRIAR', module: 'LGPD',
      entityId: dsr.id, entityType: 'dsr',
      purpose: `DSR: ${dto.request_type}`,
      ipAddress: actor.ip,
    });

    return dsr;
  }

  async findAllDsrs(tenantId: string, filters: any, actor: any) {
    const { status, request_type } = filters;
    const sortBy = safeSortField(filters.sort_by, ['created_at', 'updated_at', 'status', 'request_type', 'due_date']);
    const sortOrd = safeSortOrder(filters.sort_order);
    const { page, limit, skip } = safePagination(filters.page, filters.limit);

    const where: any = {
      tenant_id: tenantId,
      ...(status && { status }),
      ...(request_type && { request_type }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.data_subject_requests.findMany({
        where,
        orderBy: { [sortBy]: sortOrd },
        skip,
        take: limit,
      }),
      this.prisma.data_subject_requests.count({ where }),
    ]);

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'LGPD',
      ipAddress: actor.ip,
    });

    return { data, total, page, limit };
  }

  async updateDsr(tenantId: string, id: string, dto: any, actor: any) {
    const dsr = await this.prisma.data_subject_requests.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!dsr) throw new NotFoundException('Solicitação não encontrada');

    const updated = await this.prisma.data_subject_requests.update({
      where: { id },
      data: {
        status: dto.status,
        response: dto.response,
        resolved_by: dto.status === 'CONCLUIDO' ? actor.id : undefined,
        resolved_at: dto.status === 'CONCLUIDO' ? new Date() : undefined,
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'ALTERAR_STATUS', module: 'LGPD',
      entityId: id, entityType: 'dsr',
      metadata: { prev_status: dsr.status, new_status: dto.status },
      ipAddress: actor.ip,
    });

    return updated;
  }

  async revokeConsent(tenantId: string, consentId: string, actor: any, reason: string) {
    const consent = await this.prisma.consent_records.findFirst({
      where: { id: consentId, tenant_id: tenantId },
    });
    if (!consent) throw new NotFoundException('Registro de consentimento não encontrado');

    const updated = await this.prisma.consent_records.update({
      where: { id: consentId },
      data: { revoked_at: new Date(), revoked_by: actor.id, revocation_reason: reason },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'REVOGAR_CONSENTIMENTO', module: 'LGPD',
      entityId: consentId, entityType: 'consent',
      purpose: reason,
      ipAddress: actor.ip,
    });

    return updated;
  }
}
