# Sirius — Arquitetura Técnica

---

## 1. Visão Geral da Arquitetura

O Sirius é uma aplicação web full stack organizada como **monorepo** com a seguinte composição:

```
┌─────────────────────────────────────────────────┐
│                  Frontend (Next.js 14)           │
│            React 18 · Tailwind CSS · Zustand     │
├─────────────────────────────────────────────────┤
│                     API REST                     │
│                  NestJS 10 (Node.js)             │
│        Passport JWT · class-validator · Prisma   │
├──────────┬──────────┬───────────┬───────────────┤
│ PostgreSQL│  Redis   │   MinIO   │   BullMQ      │
│    16     │    7     │   (S3)    │  (filas)      │
└──────────┴──────────┴───────────┴───────────────┘
```

### Princípios arquiteturais

| Princípio | Implementação |
|---|---|
| Modularidade | Cada domínio em módulo NestJS independente |
| Separação de responsabilidades | Controller → Service → Repository → Prisma |
| Multi-tenancy | Isolamento por `tenant_id` em todas as queries |
| Auditabilidade | Trilha append-only com particionamento mensal |
| Privacy by design | Mascaramento, retenção, consentimento nativo |
| Segurança por padrão | RBAC, JWT, Helmet, CSP, validação rigorosa |

---

## 2. Stack Tecnológica

### Backend

| Componente | Tecnologia | Versão | Papel |
|---|---|---|---|
| Runtime | Node.js | 20 LTS | Ambiente de execução |
| Framework | NestJS | 10.x | Framework HTTP com IoC |
| ORM | Prisma | 6.x | Acesso a banco com tipagem |
| Auth | Passport + JWT | — | Autenticação e autorização |
| Validação | class-validator | — | Validação de DTOs |
| Documentação | Swagger/OpenAPI | 3.1 | Documentação interativa |
| Segurança | Helmet | 8.x | Headers HTTP de segurança |
| Rate limiting | @nestjs/throttler | 6.x | Proteção contra abuso |

### Frontend

| Componente | Tecnologia | Versão | Papel |
|---|---|---|---|
| Framework | Next.js | 14.x | SSR, roteamento, otimização |
| UI | React | 18.x | Componentes reativos |
| Estilo | Tailwind CSS | 3.4 | Utilitários CSS |
| Estado | Zustand | 5.x | Gerenciamento de estado |
| Data fetching | SWR | 2.x | Cache e revalidação |
| Forms | React Hook Form + Zod | — | Formulários com validação |
| Ícones | Lucide React | — | Iconografia |

### Infraestrutura

| Componente | Tecnologia | Papel |
|---|---|---|
| Banco de dados | PostgreSQL 16 | Armazenamento relacional |
| Cache | Redis 7 | Sessões, cache, rate limit |
| Armazenamento | MinIO | Documentos e arquivos (S3-compatible) |
| Monorepo | Turborepo | Build orchestration |
| Containerização | Docker + Compose | Ambiente local e produção |

---

## 3. Estrutura do Monorepo

```
sirius/
├── apps/
│   ├── api/                    # Backend NestJS
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Modelo de dados
│   │   │   └── seed.ts         # Dados iniciais
│   │   └── src/
│   │       ├── auth/           # Autenticação e autorização
│   │       ├── kyc/            # Módulo KYC (CRUD + workflow)
│   │       ├── kye/            # Módulo KYE
│   │       ├── kys/            # Módulo KYS
│   │       ├── documents/      # Gestão documental
│   │       ├── import/         # Importação em lote
│   │       ├── audit/          # Trilha de auditoria
│   │       ├── privacy/        # LGPD
│   │       ├── workflow/       # Motor de workflow
│   │       ├── dashboard/      # KPIs e indicadores
│   │       ├── users/          # Gestão de usuários
│   │       ├── settings/       # Configurações
│   │       ├── alerts/         # Alertas e notificações
│   │       ├── reports/        # Relatórios
│   │       ├── prisma/         # PrismaService global
│   │       └── common/         # Utilitários compartilhados
│   │           ├── filters/    # Exception filters
│   │           ├── interceptors/
│   │           └── utils/      # Validators, pagination, query-safety
│   └── web/                    # Frontend Next.js
│       └── src/
│           ├── app/            # App Router (páginas)
│           │   ├── (auth)/     # Login, MFA
│           │   └── (dashboard)/ # Páginas autenticadas
│           ├── components/     # Componentes reutilizáveis
│           │   ├── layout/     # Sidebar, Topbar
│           │   └── shared/     # DataTable, Badges, Pagination
│           ├── lib/            # API client, hooks
│           └── store/          # Zustand stores
├── packages/
│   └── types/                  # Tipos TypeScript compartilhados
├── database/
│   ├── schema.sql              # DDL completo
│   └── init/                   # Scripts de inicialização
├── templates/                  # Templates de importação CSV
├── docs/                       # Documentação
├── docker-compose.yml          # Stack de desenvolvimento
└── docker-compose.prod.yml     # Stack de produção
```

---

## 4. Modelo de Dados

### 4.1 Diagrama Entidade-Relacionamento (simplificado)

```
tenants ──┬── users ──── user_roles ──── roles ──── role_permissions ──── permissions
          │
          ├── persons ──┬── persons_pf
          │             └── persons_pj
          │
          ├── employees
          │
          ├── suppliers
          │
          ├── documents ──── document_types
          │
          ├── workflows ──── workflow_steps ──── workflow_transitions
          │         └── cases ──── case_history
          │
          ├── import_batches ──── import_errors
          │
          ├── audit_logs (particionado por mês)
          │
          ├── access_logs (particionado por mês)
          │
          ├── data_subject_requests
          ├── consent_records
          ├── retention_policies
          │
          ├── alerts
          ├── tasks
          ├── settings
          ├── lookup_tables
          └── reports
```

### 4.2 Tabelas principais

| Tabela | Registros | Propósito |
|---|---|---|
| tenants | Multi-tenancy | Isolamento por organização |
| users | Usuários | Autenticação e perfis |
| roles / permissions | RBAC | Controle de acesso |
| persons + persons_pf/pj | KYC | Clientes PF e PJ |
| employees | KYE | Colaboradores |
| suppliers | KYS | Fornecedores |
| documents | Documentos | Anexos com versionamento |
| workflows / cases | Workflow | Motor de estados |
| audit_logs | Auditoria | Trilha imutável particionada |
| data_subject_requests | LGPD | Solicitações de titulares |

### 4.3 Estratégias de dados

| Estratégia | Implementação |
|---|---|
| Soft delete | Campo `deleted_at` em todas as entidades |
| Versionamento | Campo `version` auto-incrementado por trigger |
| Full-text search | Índice GIN com `to_tsvector('portuguese', ...)` |
| Busca parcial | Índice trigram (`pg_trgm`) para CPF/CNPJ |
| Particionamento | `audit_logs` e `access_logs` por mês (RANGE) |
| Auditoria | Triggers `updated_at` e `version` automáticos |

---

## 5. Autenticação e Autorização

### 5.1 Fluxo de autenticação

```
Cliente → POST /v1/auth/login → LocalStrategy (Passport)
  → AuthService.validateUser() → bcrypt.compare()
    → Se válido: JwtService.sign() → { access_token, refresh_token }
    → Se inválido: failed_attempts++ → Lockout após 5 tentativas
```

### 5.2 JWT

| Token | Expiração | Uso |
|---|---|---|
| Access Token | 15 minutos | Autenticação em cada request |
| Refresh Token | 7 dias | Renovação do access token |

Payload do access token:
```json
{
  "sub": "uuid-do-usuario",
  "email": "usuario@empresa.com",
  "tenantId": "uuid-do-tenant",
  "roles": ["analista"]
}
```

### 5.3 RBAC (Role-Based Access Control)

```
Usuário ──N:M── Roles ──N:M── Permissions
                                 │
                          action + resource
                          Ex: "kyc_customer:create"
```

O `RolesGuard` verifica as roles do JWT contra as requeridas pelo endpoint via decorator `@Roles(...)`.

### 5.4 Hardening aplicado

| Medida | Descrição |
|---|---|
| bcrypt 12 rounds | Hash de senhas e refresh tokens |
| Anti-enumeração | Lockout não revela status da conta |
| Segregação de funções | Criador não pode aprovar próprio registro |
| Proteção contra escalação | Non-super_admin não pode atribuir super_admin |
| Campos sensíveis removidos | password_hash, failed_attempts, locked_until |

---

## 6. Segurança

### 6.1 Headers HTTP (Helmet)

| Header | Valor |
|---|---|
| Content-Security-Policy | `default-src 'self'; script-src 'self'; object-src 'none'; frame-src 'none'` |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` (via CSP frame-ancestors) |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Cross-Origin-Embedder-Policy | `require-corp` |
| Cross-Origin-Opener-Policy | `same-origin` |

### 6.2 Proteção contra SQL Injection

Todas as queries usam:
- **Prisma Client** (queries parametrizadas nativamente)
- **`$queryRaw` tagged templates** (para queries customizadas — auto-parametrizado)
- **Nunca `$queryRawUnsafe`** com interpolação de strings

### 6.3 Validação de entrada

| Camada | Mecanismo |
|---|---|
| Controller | `class-validator` via `ValidationPipe` (whitelist + forbidNonWhitelisted) |
| Service | Validação de negócio (CPF, CNPJ, allowlists) |
| Query params | `safeSortField()`, `safePagination()`, `safeSortOrder()` |
| IDs | Regex UUID validation antes de queries |

### 6.4 CORS

- Origens validadas contra allowlist do `.env`
- Sem wildcards
- Preflight cache de 600 segundos
- Headers restritos: `Content-Type`, `Authorization`, `X-Request-ID`

### 6.5 Rate Limiting

- Global: 100 requests / 60 segundos por IP
- Login: lockout após 5 tentativas por conta

---

## 7. Privacidade (LGPD)

### 7.1 Privacy by Design implementado

| Princípio LGPD | Implementação |
|---|---|
| Finalidade | Campo `purpose` obrigatório em operações sensíveis |
| Adequação | Base legal vinculada ao tratamento (`consent_records`) |
| Necessidade | `select` explícitos — nunca `SELECT *` em APIs |
| Livre acesso | Módulo de localização de dados do titular |
| Qualidade | Validação de CPF/CNPJ, duplicidade controlada |
| Transparência | Trilha de auditoria completa |
| Segurança | Criptografia, mascaramento, RBAC |
| Prevenção | Alertas de vencimento, revisão periódica |
| Não discriminação | Sem decisões automatizadas discriminatórias |
| Responsabilização | Logs imutáveis, evidência de conformidade |

### 7.2 Retenção de dados

Configurável por entidade e categoria:
```
retention_policies:
  - entity: person      | 1825 dias  | Anonimização
  - entity: employee    | 7300 dias  | Eliminação
  - entity: supplier    | 3650 dias  | Arquivamento
  - entity: audit_log   | 1825 dias  | Eliminação
```

### 7.3 Mascaramento

- CPF: `123.***.***-00`
- CNPJ: `12.***.***/****-90`
- Aplicado automaticamente conforme perfil do usuário

---

## 8. API REST

### 8.1 Convenções

| Aspecto | Convenção |
|---|---|
| Prefixo | `/v1/` em todos os endpoints |
| Formato | JSON |
| Autenticação | Bearer JWT no header `Authorization` |
| Paginação | `?page=1&limit=25&sort_by=created_at&sort_order=desc` |
| Soft delete | `DELETE` marca `deleted_at`, não remove fisicamente |
| Erros | `{ statusCode, message, error, timestamp, path }` |

### 8.2 Mapa de endpoints

| Módulo | Base | Operações |
|---|---|---|
| Auth | `/v1/auth` | login, logout, refresh |
| KYC | `/v1/kyc/customers` | CRUD, approve, reject, risk |
| KYE | `/v1/kye/employees` | CRUD, approve |
| KYS | `/v1/kys/suppliers` | CRUD, homologate, expiring-docs |
| Documents | `/v1/documents` | upload, download, status |
| Imports | `/v1/imports` | create, status, errors, rollback |
| Audit | `/v1/audit/logs` | query |
| Privacy | `/v1/privacy` | requests, locate, consent |
| Dashboard | `/v1/dashboard` | stats, kpis |
| Users | `/v1/users` | CRUD, deactivate, unlock |
| Settings | `/v1/settings` | CRUD, roles, workflows |
| Reports | `/v1/reports` | list, generate, download |
| Alerts | `/v1/alerts` | list, read, dismiss |
| Health | `/health` | health check (sem auth) |

### 8.3 Códigos de resposta

| Código | Significado |
|---|---|
| 200 | Sucesso |
| 201 | Criado com sucesso |
| 204 | Sucesso sem conteúdo (delete, logout) |
| 400 | Validação falhou |
| 401 | Token inválido ou expirado |
| 403 | Sem permissão |
| 404 | Recurso não encontrado |
| 409 | Conflito (CPF/CNPJ duplicado) |
| 422 | Regra de negócio violada |
| 429 | Rate limit atingido |
| 500 | Erro interno |

---

## 9. Deploy e Operação

### 9.1 Docker Compose — Desenvolvimento

```bash
docker compose up -d          # Postgres, Redis, MinIO
cd apps/api && npm run start:dev    # Backend
cd apps/web && npm run dev          # Frontend
```

### 9.2 Docker Compose — Produção

```bash
docker compose -f docker-compose.prod.yml up --build
```

### 9.3 Health check

```
GET /health

{
  "status": "ok",
  "database": "ok",
  "version": "1.0.0",
  "uptime": 12345.67
}
```

### 9.4 Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| DATABASE_URL | Sim | Connection string PostgreSQL |
| REDIS_URL | Sim | Connection string Redis |
| JWT_SECRET | Sim | Segredo JWT (mín. 64 chars) |
| JWT_EXPIRES_IN | Não | Expiração do access token (padrão: 15m) |
| JWT_REFRESH_EXPIRES_IN | Não | Expiração do refresh token (padrão: 7d) |
| S3_ENDPOINT | Sim | Endpoint MinIO/S3 |
| S3_ACCESS_KEY | Sim | Chave de acesso S3 |
| S3_SECRET_KEY | Sim | Chave secreta S3 |
| S3_BUCKET | Sim | Bucket para documentos |
| APP_PORT | Não | Porta da API (padrão: 3001) |
| APP_ENV | Não | development / production |
| CORS_ORIGINS | Sim | Origens permitidas (separadas por vírgula) |
| FIELD_ENCRYPTION_KEY | Sim | Chave AES-256 para campos sensíveis |

### 9.5 Observabilidade

| Aspecto | Implementação |
|---|---|
| Logs estruturados | NestJS Logger com níveis por ambiente |
| Auditoria | Tabela particionada, append-only |
| Health check | Endpoint `/health` com status do banco |
| Métricas | Preparado para Prometheus (fase 2) |
| Tracing | Preparado para OpenTelemetry (fase 2) |

---

## 10. Roadmap Técnico

### MVP (atual)
- [x] Auth JWT + RBAC
- [x] CRUD completo KYC/KYE/KYS
- [x] Workflow de aprovação
- [x] Upload de documentos
- [x] Importação CSV/XLSX
- [x] Trilha de auditoria
- [x] Módulo LGPD básico
- [x] Dashboard com KPIs
- [x] Relatórios operacionais

### Fase 2
- [ ] MFA (TOTP) obrigatório por perfil
- [ ] Multi-tenancy completo com isolamento
- [ ] Score de risco automático configurável
- [ ] Integração com bureaus de crédito
- [ ] OCR para documentos
- [ ] Filtros salvos por usuário
- [ ] Notificações por e-mail
- [ ] Exportação em PDF
- [ ] ABAC (Attribute-Based Access Control)
- [ ] Prometheus + Grafana

### Fase 3
- [ ] Integração com listas restritivas (OFAC, PEP, etc.)
- [ ] Biometria facial
- [ ] Assinatura eletrônica
- [ ] Webhooks para integrações
- [ ] i18n (internacionalização)
- [ ] Multi-moeda
- [ ] API pública com rate limiting avançado
- [ ] Mobile responsive completo
- [ ] OpenTelemetry tracing

---

*Sirius Platform v1.0 — Documentação de Arquitetura*
