import { Module } from '@nestjs/common';
import { KyeController } from './kye.controller';
import { KyeService } from './kye.service';
import { AuditModule } from '../audit/audit.module';
import { WorkflowModule } from '../workflow/workflow.module';

@Module({
  imports: [AuditModule, WorkflowModule],
  controllers: [KyeController],
  providers: [KyeService],
  exports: [KyeService],
})
export class KyeModule {}
