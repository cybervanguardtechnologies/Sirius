import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditLogInput {
  tenantId: string;
  actorId?: string;
  actorRole?: string;
  action: string;
  module: string;
  entityId?: string;
  entityType?: string;
  entityRef?: string;
  ipAddress?: string;
  userAgent?: string;
  purpose?: string;
  legalBasis?: string;
  result?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(input: AuditLogInput) {
    const actor = input.actorId
      ? await this.prisma.users.findUnique({
          where: { id: input.actorId },
          select: { email: true },
        })
      : null;

    await this.prisma.$executeRaw`
      INSERT INTO audit_logs (tenant_id, actor_id, actor_email, actor_role, action, module, entity_id, entity_type, entity_ref, ip_address, user_agent, purpose, result, metadata)
      VALUES (
        ${input.tenantId}::uuid,
        ${input.actorId ?? null}::uuid,
        ${actor?.email ?? null},
        ${input.actorRole ?? null},
        ${input.action}::log_action,
        ${input.module},
        ${input.entityId ?? null}::uuid,
        ${input.entityType ?? null},
        ${input.entityRef ?? null},
        ${input.ipAddress ?? null}::inet,
        ${input.userAgent ?? null},
        ${input.purpose ?? null},
        ${input.result ?? 'SUCESSO'},
        ${JSON.stringify(input.metadata ?? {})}::jsonb
      )
    `;
  }

  private static readonly ALLOWED_LOG_ACTIONS = new Set([
    'LOGIN', 'LOGOUT', 'LOGIN_FALHA', 'MFA_SUCESSO', 'MFA_FALHA',
    'CRIAR', 'EDITAR', 'VISUALIZAR', 'EXCLUIR', 'RESTAURAR',
    'APROVAR', 'REPROVAR', 'BLOQUEAR', 'ARQUIVAR',
    'UPLOAD_DOC', 'DOWNLOAD_DOC', 'EXPORTAR', 'IMPORTAR',
    'ALTERAR_STATUS', 'ALTERAR_RISCO', 'ALTERAR_PERMISSAO',
    'ATENDER_LGPD', 'ANONIMIZAR', 'ELIMINAR_DADOS',
    'ALTERAR_CONFIG', 'ALTERAR_POLITICA',
  ]);

  private static readonly ALLOWED_MODULES = new Set([
    'KYC', 'KYE', 'KYS', 'AUTH', 'IMPORT', 'LGPD', 'DOCUMENTOS',
    'DASHBOARD', 'USUARIOS', 'RELATORIOS', 'CONFIGURACOES', 'ALERTAS',
  ]);

  private static readonly UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private static readonly ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?Z?)?$/;

  async findAll(tenantId: string, filters: any) {
    const { actor_id, action, module: mod, entity_id, date_from, date_to } = filters;
    const page = Math.max(1, Math.min(parseInt(filters.page) || 1, 1000));
    const limit = Math.max(1, Math.min(parseInt(filters.limit) || 50, 200));
    const offset = (page - 1) * limit;

    if (!AuditService.UUID_REGEX.test(tenantId)) {
      return { data: [], total: 0, page, limit };
    }

    const data = await this.prisma.$queryRaw`
      SELECT id, tenant_id, actor_id, actor_email, actor_role, action, module,
             entity_id, entity_type, entity_ref, ip_address, purpose, result,
             metadata, created_at
      FROM audit_logs
      WHERE tenant_id = ${tenantId}::uuid
        AND (${actor_id ?? null}::uuid IS NULL OR actor_id = ${actor_id ?? null}::uuid)
        AND (${action && AuditService.ALLOWED_LOG_ACTIONS.has(action) ? action : null} IS NULL OR action = ${action && AuditService.ALLOWED_LOG_ACTIONS.has(action) ? action : null}::log_action)
        AND (${mod && AuditService.ALLOWED_MODULES.has(mod) ? mod : null} IS NULL OR module = ${mod && AuditService.ALLOWED_MODULES.has(mod) ? mod : null})
        AND (${entity_id && AuditService.UUID_REGEX.test(entity_id) ? entity_id : null}::uuid IS NULL OR entity_id = ${entity_id && AuditService.UUID_REGEX.test(entity_id) ? entity_id : null}::uuid)
        AND (${date_from && AuditService.ISO_DATE_REGEX.test(date_from) ? date_from : null}::timestamptz IS NULL OR created_at >= ${date_from && AuditService.ISO_DATE_REGEX.test(date_from) ? date_from : null}::timestamptz)
        AND (${date_to && AuditService.ISO_DATE_REGEX.test(date_to) ? date_to : null}::timestamptz IS NULL OR created_at <= ${date_to && AuditService.ISO_DATE_REGEX.test(date_to) ? date_to : null}::timestamptz)
      ORDER BY created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    const countResult = await this.prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*) as count
      FROM audit_logs
      WHERE tenant_id = ${tenantId}::uuid
        AND (${actor_id ?? null}::uuid IS NULL OR actor_id = ${actor_id ?? null}::uuid)
        AND (${action && AuditService.ALLOWED_LOG_ACTIONS.has(action) ? action : null} IS NULL OR action = ${action && AuditService.ALLOWED_LOG_ACTIONS.has(action) ? action : null}::log_action)
        AND (${mod && AuditService.ALLOWED_MODULES.has(mod) ? mod : null} IS NULL OR module = ${mod && AuditService.ALLOWED_MODULES.has(mod) ? mod : null})
        AND (${entity_id && AuditService.UUID_REGEX.test(entity_id) ? entity_id : null}::uuid IS NULL OR entity_id = ${entity_id && AuditService.UUID_REGEX.test(entity_id) ? entity_id : null}::uuid)
        AND (${date_from && AuditService.ISO_DATE_REGEX.test(date_from) ? date_from : null}::timestamptz IS NULL OR created_at >= ${date_from && AuditService.ISO_DATE_REGEX.test(date_from) ? date_from : null}::timestamptz)
        AND (${date_to && AuditService.ISO_DATE_REGEX.test(date_to) ? date_to : null}::timestamptz IS NULL OR created_at <= ${date_to && AuditService.ISO_DATE_REGEX.test(date_to) ? date_to : null}::timestamptz)
    `;

    return {
      data,
      total: Number(countResult[0]?.count ?? 0),
      page,
      limit,
    };
  }
}
