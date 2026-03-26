import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { safeSortField, safePagination, safeSortOrder } from '../common/utils/query-safety';

@Injectable()
export class KycRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(tenantId: string, filters: any) {
    const { q, type, status, risk_level, assigned_to, created_from, created_to, tags } = filters;
    const sortBy = safeSortField(filters.sort_by, ['created_at', 'updated_at', 'status', 'risk_level', 'type']);
    const sortOrd = safeSortOrder(filters.sort_order);
    const { page, limit, skip } = safePagination(filters.page, filters.limit);

    const where: any = {
      tenant_id: tenantId,
      module: 'KYC',
      deleted_at: null,
      ...(type && { type }),
      ...(status?.length && { status: { in: status } }),
      ...(risk_level?.length && { risk_level: { in: risk_level } }),
      ...(assigned_to && { assigned_to }),
      ...(created_from || created_to ? { created_at: { ...(created_from && { gte: new Date(created_from) }), ...(created_to && { lte: new Date(created_to) }) } } : {}),
      ...(tags?.length && { tags: { hasSome: tags } }),
    };

    if (q) {
      const result = await this.prisma.$queryRaw<{ id: string }[]>`
        SELECT p.id FROM persons p
        LEFT JOIN persons_pf pf ON pf.person_id = p.id
        LEFT JOIN persons_pj pj ON pj.person_id = p.id
        WHERE p.tenant_id = ${tenantId}::uuid AND p.deleted_at IS NULL
        AND (pf.nome_completo ILIKE ${`%${q}%`} OR pf.cpf ILIKE ${`%${q}%`}
          OR pj.razao_social ILIKE ${`%${q}%`} OR pj.cnpj ILIKE ${`%${q}%`}
          OR pf.email ILIKE ${`%${q}%`} OR pj.email ILIKE ${`%${q}%`})
        LIMIT 500`;
      const ids = result.map(r => r.id);
      if (ids.length === 0) return { data: [], total: 0, page, limit };
      where.id = { in: ids };
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.persons.findMany({
        where,
        include: {
          persons_pf: { select: { nome_completo: true, cpf: true, email: true, is_pep: true } },
          persons_pj: { select: { razao_social: true, cnpj: true, email: true, is_pep: true } },
        },
        orderBy: { [sortBy]: sortOrd },
        skip,
        take: limit,
      }),
      this.prisma.persons.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findById(tenantId: string, id: string) {
    return this.prisma.persons.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
      include: { persons_pf: true, persons_pj: true },
    });
  }

  async softDelete(id: string, userId: string) {
    return this.prisma.persons.update({
      where: { id },
      data: { deleted_at: new Date(), updated_by: userId },
    });
  }
}
