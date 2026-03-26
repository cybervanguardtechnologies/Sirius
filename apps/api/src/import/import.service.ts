import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ImportService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async createBatch(tenantId: string, dto: any, actor: any) {
    if (!dto.module || !dto.filename) {
      throw new BadRequestException('module e filename são obrigatórios');
    }

    const batch = await this.prisma.import_batches.create({
      data: {
        tenant_id: tenantId,
        module: dto.module,
        filename: dto.filename,
        original_name: dto.original_name,
        total_rows: dto.total_rows ?? 0,
        status: 'PENDENTE',
        created_by: actor.id,
      },
    });

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'CRIAR', module: 'IMPORTACAO',
      entityId: batch.id, entityType: 'import_batch',
      metadata: { filename: dto.original_name, module: dto.module },
      ipAddress: actor.ip,
    });

    return batch;
  }

  async findAll(tenantId: string, filters: any, actor: any) {
    const { module, status, page = 1, limit = 25, sort_by = 'created_at', sort_order = 'desc' } = filters;

    const where: any = {
      tenant_id: tenantId,
      ...(module && { module }),
      ...(status && { status }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.import_batches.findMany({
        where,
        orderBy: { [sort_by]: sort_order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.import_batches.count({ where }),
    ]);

    await this.audit.log({
      tenantId, actorId: actor.id, actorRole: actor.role,
      action: 'VISUALIZAR', module: 'IMPORTACAO',
      ipAddress: actor.ip,
    });

    return { data, total, page, limit };
  }

  async getStatus(tenantId: string, id: string, actor: any) {
    const batch = await this.prisma.import_batches.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!batch) throw new NotFoundException('Lote de importação não encontrado');

    const errors = await this.prisma.import_errors.findMany({
      where: { batch_id: id },
      orderBy: { row_number: 'asc' },
    });

    return {
      ...batch,
      errors,
      progress: batch.total_rows > 0
        ? Math.round(((batch.processed_rows ?? 0) / batch.total_rows) * 100)
        : 0,
    };
  }

  async updateBatchStatus(tenantId: string, id: string, status: string, processedRows?: number, errorCount?: number) {
    const batch = await this.prisma.import_batches.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!batch) throw new NotFoundException('Lote não encontrado');

    return this.prisma.import_batches.update({
      where: { id },
      data: {
        status,
        processed_rows: processedRows,
        error_count: errorCount,
        ...(status === 'CONCLUIDO' || status === 'ERRO' ? { finished_at: new Date() } : {}),
      },
    });
  }

  async addError(batchId: string, rowNumber: number, column: string, message: string, rawData?: any) {
    return this.prisma.import_errors.create({
      data: {
        batch_id: batchId,
        row_number: rowNumber,
        column,
        message,
        raw_data: rawData ? JSON.stringify(rawData) : null,
      },
    });
  }
}
