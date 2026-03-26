import { Module } from '@nestjs/common';
import { KysController } from './kys.controller';
import { KysService } from './kys.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [AuditModule],
  controllers: [KysController],
  providers: [KysService],
  exports: [KysService],
})
export class KysModule {}
