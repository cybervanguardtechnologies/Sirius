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

  async findAll(tenantId: string, filters: any) {
    const { actor_id, action, module, entity_id, date_from, date_to, page = 1, limit = 50 } = filters;

    const conditions: string[] = [`tenant_id = '${tenantId}'`];
    if (actor_id) conditions.push(`actor_id = '${actor_id}'`);
    if (action) conditions.push(`action = '${action}'`);
    if (module) conditions.push(`module = '${module}'`);
    if (entity_id) conditions.push(`entity_id = '${entity_id}'`);
    if (date_from) conditions.push(`created_at >= '${date_from}'`);
    if (date_to) conditions.push(`created_at <= '${date_to}'`);

    const where = conditions.join(' AND ');
    const offset = (page - 1) * limit;

    const data = await this.prisma.$queryRawUnsafe(
      `SELECT * FROM audit_logs WHERE ${where} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`
    );
    const countResult = await this.prisma.$queryRawUnsafe<{count: bigint}[]>(
      `SELECT COUNT(*) as count FROM audit_logs WHERE ${where}`
    );

    return {
      data,
      total: Number(countResult[0]?.count ?? 0),
      page,
      limit,
    };
  }
}
