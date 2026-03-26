import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private audit: AuditService,
  ) {}

  async validateUser(email: string, password: string, tenantSlug?: string) {
    const user = await this.prisma.users.findFirst({
      where: { email, deleted_at: null, is_active: true },
      include: { user_roles: { include: { role: true } } },
    });

    if (!user) return null;

    if (user.locked_until && user.locked_until > new Date()) {
      throw new ForbiddenException('Conta temporariamente bloqueada');
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      await this.prisma.users.update({
        where: { id: user.id },
        data: {
          failed_attempts: { increment: 1 },
          ...(user.failed_attempts >= 4 ? { locked_until: new Date(Date.now() + 30 * 60 * 1000) } : {}),
        },
      });
      return null;
    }

    await this.prisma.users.update({
      where: { id: user.id },
      data: { failed_attempts: 0, locked_until: null, last_login_at: new Date() },
    });

    return user;
  }

  async login(user: any, ip?: string, userAgent?: string) {
    const roles = user.user_roles?.map((ur: any) => ur.role.name) ?? [];
    const payload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenant_id,
      roles,
    };

    const accessToken = this.jwt.sign(payload);
    const refreshToken = this.jwt.sign(payload, {
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
    });

    const refreshHash = await bcrypt.hash(refreshToken, 10);
    await this.prisma.refresh_tokens.create({
      data: {
        user_id: user.id,
        token_hash: refreshHash,
        ip_address: ip,
        user_agent: userAgent,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await this.audit.log({
      tenantId: user.tenant_id,
      actorId: user.id,
      actorRole: roles[0],
      action: 'LOGIN',
      module: 'AUTH',
      ipAddress: ip,
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
      token_type: 'Bearer',
      mfa_required: user.mfa_enabled,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roles,
        tenant_id: user.tenant_id,
      },
    };
  }

  async logout(userId: string, tenantId: string, ip?: string) {
    await this.prisma.refresh_tokens.updateMany({
      where: { user_id: userId, revoked_at: null },
      data: { revoked_at: new Date() },
    });

    await this.audit.log({
      tenantId,
      actorId: userId,
      action: 'LOGOUT',
      module: 'AUTH',
      ipAddress: ip,
    });
  }
}
