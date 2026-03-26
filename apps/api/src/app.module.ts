import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { KycModule } from './kyc/kyc.module';
import { KyeModule } from './kye/kye.module';
import { KysModule } from './kys/kys.module';
import { DocumentsModule } from './documents/documents.module';
import { AuditModule } from './audit/audit.module';
import { WorkflowModule } from './workflow/workflow.module';
import { PrivacyModule } from './privacy/privacy.module';
import { ImportModule } from './import/import.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UsersModule } from './users/users.module';
import { SettingsModule } from './settings/settings.module';
import { AlertsModule } from './alerts/alerts.module';
import { ReportsModule } from './reports/reports.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    KycModule,
    KyeModule,
    KysModule,
    DocumentsModule,
    AuditModule,
    WorkflowModule,
    PrivacyModule,
    ImportModule,
    DashboardModule,
    UsersModule,
    SettingsModule,
    AlertsModule,
    ReportsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
