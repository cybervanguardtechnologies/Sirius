import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { validateCpf } from '../common/utils/validators';
import { safeSortField, safePagination, safeSortOrder } from '../common/utils/query-safety';

@Injectable()
export class KyeService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll(tenantId: string, filters: any, actor: any) {
    const { q, status, department, employment_type } = filters;
    const sortBy = safeSortField(filters.sort_by, ['created_at', 'updated_at', 'nome', 'status', 'department', 'hire_date']);
    const sortOrd = safeSortOrder(filters.sort_order);
    const { page, limit, skip } = safePagination(filters.page, filters.limit);
    const where: any = { tenant_id: tenantId, deleted_at: null, ...(status?.length && { status: { in: status } }), ...(department && { department }), ...(employment_type && { employment_type }) };

    if (q) {
      where.OR = [{ nome: { contains: q, mode: 'insensitive' } }, { cpf: { contains: q } }, { email: { contains: q, mode: 'insensitive' } }, { registration_id: { contains: q } }];
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.employees.findMany({ where, orderBy: { [sortBy]: sortOrd }, skip, take: limit }),
      this.prisma.employees.count({ where }),
    ]);

    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'VISUALIZAR', module: 'KYE', ipAddress: actor.ip });
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string, actor: any) {
    const record = await this.prisma.employees.findFirst({ where: { id, tenant_id: tenantId, deleted_at: null } });
    if (!record) throw new NotFoundException('Colaborador não encontrado');
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'VISUALIZAR', module: 'KYE', entityId: id, entityType: 'employee', ipAddress: actor.ip });
    return record;
  }

  async create(tenantId: string, dto: any, actor: any) {
    if (!validateCpf(dto.cpf)) throw new BadRequestException('CPF inválido');
    const existing = await this.prisma.employees.findFirst({ where: { registration_id: dto.registration_id, tenant_id: tenantId, deleted_at: null } });
    if (existing) throw new ConflictException('Matrícula já cadastrada');

    let address;
    if (dto.address) address = await this.prisma.addresses.create({ data: dto.address });

    const employee = await this.prisma.employees.create({
      data: { tenant_id: tenantId, nome: dto.nome, cpf: dto.cpf, registration_id: dto.registration_id, position: dto.position, department: dto.department, hire_date: new Date(dto.hire_date), employment_type: dto.employment_type, email: dto.email, phone: dto.phone, address_id: address?.id, conflict_of_interest: dto.conflict_of_interest ?? false, is_pep: dto.is_pep ?? false, status: 'RASCUNHO', risk_level: 'BAIXO', created_by: actor.id },
    });

    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'CRIAR', module: 'KYE', entityId: employee.id, entityType: 'employee', ipAddress: actor.ip });
    return employee;
  }

  async approve(tenantId: string, id: string, actor: any) {
    const record = await this.prisma.employees.findFirst({ where: { id, tenant_id: tenantId, deleted_at: null } });
    if (!record) throw new NotFoundException();
    await this.prisma.employees.update({ where: { id }, data: { status: 'APROVADO', approved_by: actor.id, approved_at: new Date() } });
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'APROVAR', module: 'KYE', entityId: id, entityType: 'employee', ipAddress: actor.ip });
    return { success: true, status: 'APROVADO' };
  }
}
