import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findByEntity(tenantId: string, entityId: string, entityType: string, actor: any) {
    const documents = await this.prisma.documents.findMany({
      where: { tenant_id: tenantId, entity_id: entityId, entity_type: entityType, deleted_at: null },
      orderBy: { created_at: 'desc' },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'DOCUMENTOS',
      entityId, entityType,
      ipAddress: actor.ip,
    });

    return documents;
  }

  async findOne(tenantId: string, id: string, actor: any) {
    const doc = await this.prisma.documents.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });
    if (!doc) throw new NotFoundException('Documento não encontrado');

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'DOCUMENTOS',
      entityId: id, entityType: 'document',
      ipAddress: actor.ip,
    });

    return doc;
  }

  async upload(tenantId: string, dto: any, actor: any) {
    if (!dto.entity_id || !dto.entity_type) {
      throw new BadRequestException('entity_id e entity_type são obrigatórios');
    }

    const document = await this.prisma.documents.create({
      data: {
        tenant_id: tenantId,
        entity_id: dto.entity_id,
        entity_type: dto.entity_type,
        doc_type: dto.doc_type,
        filename: dto.filename,
        original_name: dto.original_name,
        mime_type: dto.mime_type,
        size_bytes: dto.size_bytes,
        s3_key: dto.s3_key,
        s3_bucket: dto.s3_bucket ?? process.env.S3_BUCKET,
        hash_sha256: dto.hash_sha256,
        expires_at: dto.expires_at ? new Date(dto.expires_at) : null,
        uploaded_by: actor.id,
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'CRIAR', module: 'DOCUMENTOS',
      entityId: document.id, entityType: 'document',
      metadata: { filename: dto.original_name, doc_type: dto.doc_type },
      ipAddress: actor.ip,
    });

    return document;
  }

  async updateStatus(tenantId: string, id: string, status: string, actor: any, notes?: string) {
    const doc = await this.prisma.documents.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });
    if (!doc) throw new NotFoundException('Documento não encontrado');

    const updated = await this.prisma.documents.update({
      where: { id },
      data: {
        status,
        verified_by: actor.id,
        verified_at: new Date(),
        verification_notes: notes,
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'ALTERAR_STATUS', module: 'DOCUMENTOS',
      entityId: id, entityType: 'document',
      metadata: { prev_status: doc.status, new_status: status },
      ipAddress: actor.ip,
    });

    return updated;
  }

  async softDelete(tenantId: string, id: string, actor: any, justification: string) {
    const doc = await this.prisma.documents.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });
    if (!doc) throw new NotFoundException('Documento não encontrado');

    await this.prisma.documents.update({
      where: { id },
      data: { deleted_at: new Date(), deleted_by: actor.id },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'EXCLUIR', module: 'DOCUMENTOS',
      entityId: id, entityType: 'document',
      purpose: justification,
      ipAddress: actor.ip,
    });
  }

  async expiringDocuments(tenantId: string, days: number = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.prisma.documents.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
        expires_at: { lte: futureDate, gte: new Date() },
      },
      orderBy: { expires_at: 'asc' },
    });
  }
}
