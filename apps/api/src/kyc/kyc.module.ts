import { Module } from '@nestjs/common';
import { KycController } from './kyc.controller';
import { KycService } from './kyc.service';
import { KycRepository } from './kyc.repository';
import { AuditModule } from '../audit/audit.module';
import { WorkflowModule } from '../workflow/workflow.module';

@Module({
  imports: [AuditModule, WorkflowModule],
  controllers: [KycController],
  providers: [KycService, KycRepository],
  exports: [KycService],
})
export class KycModule {}
