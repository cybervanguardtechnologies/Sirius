import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { validateCnpj } from '../common/utils/validators';
import { safeSortField, safePagination, safeSortOrder } from '../common/utils/query-safety';

@Injectable()
export class KysService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll(tenantId: string, filters: any, actor: any) {
    const { q, criticality, status } = filters;
    const sortBy = safeSortField(filters.sort_by, ['created_at', 'updated_at', 'razao_social', 'status', 'criticality']);
    const sortOrd = safeSortOrder(filters.sort_order);
    const { page, limit, skip } = safePagination(filters.page, filters.limit);
    const where: any = { tenant_id: tenantId, deleted_at: null, ...(criticality && { criticality }), ...(status?.length && { status: { in: status } }) };

    if (q) {
      where.OR = [{ razao_social: { contains: q, mode: 'insensitive' } }, { cnpj: { contains: q } }, { email: { contains: q, mode: 'insensitive' } }];
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.suppliers.findMany({ where, orderBy: { [sortBy]: sortOrd }, skip, take: limit }),
      this.prisma.suppliers.count({ where }),
    ]);

    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'VISUALIZAR', module: 'KYS', ipAddress: actor.ip });
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string, actor: any) {
    const record = await this.prisma.suppliers.findFirst({ where: { id, tenant_id: tenantId, deleted_at: null } });
    if (!record) throw new NotFoundException('Fornecedor não encontrado');
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'VISUALIZAR', module: 'KYS', entityId: id, entityType: 'supplier', ipAddress: actor.ip });
    return record;
  }

  async create(tenantId: string, dto: any, actor: any) {
    if (!validateCnpj(dto.cnpj)) throw new BadRequestException('CNPJ inválido');
    const existing = await this.prisma.suppliers.findFirst({ where: { cnpj: dto.cnpj, tenant_id: tenantId, deleted_at: null } });
    if (existing) throw new ConflictException('CNPJ já cadastrado');

    let address;
    if (dto.address) address = await this.prisma.addresses.create({ data: dto.address });

    const supplier = await this.prisma.suppliers.create({
      data: { tenant_id: tenantId, razao_social: dto.razao_social, cnpj: dto.cnpj, supplier_type: dto.supplier_type, category: dto.category, criticality: dto.criticality ?? 'BAIXO', main_contact: dto.main_contact, email: dto.email, phone: dto.phone, address_id: address?.id, status: 'RASCUNHO', created_by: actor.id },
    });

    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'CRIAR', module: 'KYS', entityId: supplier.id, entityType: 'supplier', ipAddress: actor.ip });
    return supplier;
  }

  async homologate(tenantId: string, id: string, actor: any, notes?: string) {
    const record = await this.prisma.suppliers.findFirst({ where: { id, tenant_id: tenantId, deleted_at: null } });
    if (!record) throw new NotFoundException();
    await this.prisma.suppliers.update({ where: { id }, data: { status: 'APROVADO', homologated_by: actor.id, homologated_at: new Date() } });
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'APROVAR', module: 'KYS', entityId: id, entityType: 'supplier', purpose: notes, ipAddress: actor.ip });
    return { success: true, status: 'APROVADO' };
  }

  async expiringDocs(tenantId: string, days: number = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    return this.prisma.suppliers.findMany({
      where: { tenant_id: tenantId, deleted_at: null, doc_expiry_at: { lte: futureDate } },
      orderBy: { doc_expiry_at: 'asc' },
    });
  }
}
