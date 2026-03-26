import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkflowService {
  constructor(private prisma: PrismaService) {}

  async initCase(tx: any, tenantId: string, entityId: string, entityType: string, actorId: string) {
    const workflow = await tx.workflows.findFirst({
      where: { tenant_id: tenantId, entity_type: entityType, is_active: true },
      include: { steps: { where: { is_initial: true } } },
    });

    if (!workflow || workflow.steps.length === 0) return null;

    const initialStep = workflow.steps[0];

    const caseRecord = await tx.cases.create({
      data: {
        tenant_id: tenantId,
        entity_id: entityId,
        entity_type: entityType,
        workflow_id: workflow.id,
        current_step_id: initialStep.id,
        created_by: actorId,
      },
    });

    await tx.case_history.create({
      data: {
        case_id: caseRecord.id,
        to_step_id: initialStep.id,
        actor_id: actorId,
        action: 'INICIAR',
      },
    });

    return caseRecord;
  }

  async transition(caseId: string, toStepId: string, actorId: string, comment?: string, justification?: string) {
    const existing = await this.prisma.cases.findUnique({ where: { id: caseId } });
    if (!existing) throw new Error('Case not found');

    await this.prisma.$transaction(async (tx) => {
      await tx.cases.update({
        where: { id: caseId },
        data: { current_step_id: toStepId },
      });

      await tx.case_history.create({
        data: {
          case_id: caseId,
          from_step_id: existing.current_step_id,
          to_step_id: toStepId,
          actor_id: actorId,
          action: 'TRANSICAO',
          comment,
          justification,
        },
      });
    });
  }
}
