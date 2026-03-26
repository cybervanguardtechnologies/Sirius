import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { KycRepository } from './kyc.repository';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { WorkflowService } from '../workflow/workflow.service';
import { validateCpf, validateCnpj } from '../common/utils/validators';

@Injectable()
export class KycService {
  constructor(
    private repo: KycRepository,
    private prisma: PrismaService,
    private audit: AuditService,
    private workflow: WorkflowService,
  ) {}

  async findAll(tenantId: string, filters: any, actor: any) {
    const result = await this.repo.findMany(tenantId, filters);
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'VISUALIZAR', module: 'KYC', purpose: 'Consulta de listagem', ipAddress: actor.ip });
    return result;
  }

  async findOne(tenantId: string, id: string, actor: any) {
    const record = await this.repo.findById(tenantId, id);
    if (!record) throw new NotFoundException('Cadastro não encontrado');
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'VISUALIZAR', module: 'KYC', entityId: id, entityType: 'person', ipAddress: actor.ip });
    return record;
  }

  async create(tenantId: string, dto: any, actor: any) {
    if (dto.type === 'PF') {
      if (!dto.pf) throw new BadRequestException('Dados de Pessoa Física obrigatórios');
      if (!validateCpf(dto.pf.cpf)) throw new BadRequestException('CPF inválido');
      const existing = await this.prisma.persons_pf.findFirst({ where: { cpf: dto.pf.cpf, person: { tenant_id: tenantId, deleted_at: null } } });
      if (existing) throw new ConflictException('CPF já cadastrado neste tenant');
    } else {
      if (!dto.pj) throw new BadRequestException('Dados de Pessoa Jurídica obrigatórios');
      if (!validateCnpj(dto.pj.cnpj)) throw new BadRequestException('CNPJ inválido');
      const existing = await this.prisma.persons_pj.findFirst({ where: { cnpj: dto.pj.cnpj, person: { tenant_id: tenantId, deleted_at: null } } });
      if (existing) throw new ConflictException('CNPJ já cadastrado neste tenant');
    }

    const address = await this.prisma.addresses.create({ data: dto.address });

    const person = await this.prisma.$transaction(async (tx) => {
      const p = await tx.persons.create({
        data: { tenant_id: tenantId, type: dto.type, module: 'KYC', status: 'RASCUNHO', risk_level: 'BAIXO', tags: dto.tags ?? [], notes: dto.notes, created_by: actor.id },
      });

      if (dto.type === 'PF') {
        await tx.persons_pf.create({ data: { person_id: p.id, address_id: address.id, ...dto.pf } });
      } else {
        await tx.persons_pj.create({ data: { person_id: p.id, address_id: address.id, ...dto.pj } });
      }

      await this.workflow.initCase(tx, tenantId, p.id, 'KYC_' + dto.type, actor.id);

      await tx.consent_records.create({
        data: { tenant_id: tenantId, entity_id: p.id, entity_type: 'person', purpose: dto.purpose, legal_basis: dto.legal_basis, recorded_by: actor.id },
      });

      return p;
    });

    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'CRIAR', module: 'KYC', entityId: person.id, entityType: 'person', purpose: dto.purpose, ipAddress: actor.ip });
    return person;
  }

  async approve(tenantId: string, id: string, dto: any, actor: any) {
    const record = await this.repo.findById(tenantId, id);
    if (!record) throw new NotFoundException();
    if (!['PENDENTE_APROVACAO', 'EM_ANALISE'].includes(record.status)) throw new BadRequestException('Status inválido para aprovação');

    // Segregation of duties: creator cannot approve their own record
    if (record.created_by === actor.id) {
      throw new BadRequestException('O criador do registro não pode aprovar o próprio cadastro (segregação de funções)');
    }

    await this.prisma.persons.update({
      where: { id },
      data: { status: 'APROVADO', approved_by: actor.id, approved_at: new Date(), last_review_at: new Date(), next_review_at: this.calcNextReview(record.risk_level) },
    });

    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'APROVAR', module: 'KYC', entityId: id, entityType: 'person', ipAddress: actor.ip });
    return { success: true, status: 'APROVADO' };
  }

  async reject(tenantId: string, id: string, dto: any, actor: any) {
    const record = await this.repo.findById(tenantId, id);
    if (!record) throw new NotFoundException();
    if (!dto?.justification) throw new BadRequestException('Justificativa obrigatória para reprovação');

    await this.prisma.persons.update({ where: { id }, data: { status: 'REPROVADO', updated_by: actor.id } });
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'REPROVAR', module: 'KYC', entityId: id, entityType: 'person', purpose: dto.justification, ipAddress: actor.ip });
    return { success: true, status: 'REPROVADO' };
  }

  async updateRisk(tenantId: string, id: string, dto: any, actor: any) {
    const record = await this.repo.findById(tenantId, id);
    if (!record) throw new NotFoundException();

    await this.prisma.persons.update({
      where: { id },
      data: { risk_level: dto.risk_level, risk_score: dto.risk_score, score_method: 'MANUAL', score_reason: dto.justification, updated_by: actor.id },
    });

    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'ALTERAR_RISCO', module: 'KYC', entityId: id, entityType: 'person', purpose: dto.justification, metadata: { prev_risk: record.risk_level, new_risk: dto.risk_level }, ipAddress: actor.ip });
    return { success: true };
  }

  async softDelete(tenantId: string, id: string, actor: any, justification: string) {
    const record = await this.repo.findById(tenantId, id);
    if (!record) throw new NotFoundException();
    await this.repo.softDelete(id, actor.id);
    await this.audit.log({ tenantId, actorId: actor.id, actorRole: actor.role, action: 'EXCLUIR', module: 'KYC', entityId: id, entityType: 'person', purpose: justification, ipAddress: actor.ip });
  }

  private calcNextReview(riskLevel: string): Date {
    const days: Record<string, number> = { BAIXO: 365, MEDIO: 180, ALTO: 90, CRITICO: 30 };
    const d = new Date();
    d.setDate(d.getDate() + (days[riskLevel] ?? 365));
    return d;
  }
}
