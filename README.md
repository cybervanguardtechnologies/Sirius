# Sirius — KYC · KYE · KYS Platform

> Plataforma corporativa de verificação de compliance — Know Your Customer, Know Your Employee, Know Your Supplier.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)]()
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red)]()
[![Next.js](https://img.shields.io/badge/Next.js-14.x-black)]()
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)]()
[![License](https://img.shields.io/badge/License-Proprietary-gray)]()

---

## Documentação

| Documento | Descrição |
|---|---|
| [Manual do Usuário](docs/MANUAL_USUARIO.md) | Guia completo de uso do sistema para todos os perfis |
| [Guia de Instalação](docs/INSTALACAO.md) | Instruções detalhadas para setup local e produção |
| [Arquitetura Técnica](docs/ARQUITETURA.md) | Stack, modelo de dados, autenticação, API, deploy |
| [Segurança e Hardening](docs/SEGURANCA.md) | Política de segurança, controles e recomendações |
| [Conformidade LGPD](docs/LGPD.md) | Princípios, bases legais, direitos do titular, retenção |
| [OpenAPI Spec](docs/openapi.yaml) | Especificação completa da API REST |

---

## Visão Geral

O **Sirius** é uma plataforma web full stack para processos de compliance corporativo:

- **KYC** — Cadastro, análise e monitoramento de clientes (PF e PJ)
- **KYE** — Validação e gestão de colaboradores
- **KYS** — Homologação e acompanhamento de fornecedores

### Funcionalidades Principais

- Cadastro e gestão com workflow configurável
- Importação de dados (CSV, XLSX, JSON)
- Upload e gestão de documentos com checklist por tipo
- Busca avançada com filtros compostos
- Controle de acesso por perfil (RBAC)
- Trilha de auditoria completa (append-only)
- Módulo LGPD para atendimento ao titular
- Dashboard operacional com KPIs
- Relatórios operacionais e de compliance
- Score de risco manual/automático
- Alertas e notificações
- Multiempresa (preparado)

---

## Pré-requisitos

| Ferramenta | Versão mínima |
|---|---|
| Node.js | 20.x LTS |
| npm | 10.x |
| Docker | 24.x |
| Docker Compose | 2.x |
| Git | 2.x |

---

## Estrutura do Repositório

```
sirius/
├── apps/
│   ├── api/           # Backend NestJS
│   └── web/           # Frontend Next.js
├── packages/
│   └── types/         # Tipos TypeScript compartilhados
├── database/
│   ├── schema.sql     # DDL completo
│   └── init/          # Scripts de inicialização do Postgres
├── templates/         # Templates de importação CSV
├── docs/              # OpenAPI spec, documentação
├── docker-compose.yml
└── docker-compose.prod.yml
```

---

## Configuração Inicial

### 1. Clone o repositório

```bash
git clone https://github.com/cybervanguardtechnologies/Sirius.git
cd Sirius
```

### 2. Copie os arquivos de variáveis de ambiente

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

### 3. Suba a infraestrutura local

```bash
docker compose up -d
```

Serviços disponíveis:

| Serviço | Endereço | Credenciais |
|---|---|---|
| PostgreSQL | `localhost:5432` | `kyc_user` / `kyc_pass` |
| Redis | `localhost:6379` | — |
| MinIO Console | `http://localhost:9001` | `minio_admin` / `minio_password` |
| MinIO API | `http://localhost:9000` | — |

### 4. Instale as dependências

```bash
npm install
```

### 5. Configure o banco de dados

```bash
cd apps/api
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

### 6. Inicie o projeto

```bash
# Terminal 1 — Backend
cd apps/api
npm run start:dev

# Terminal 2 — Frontend
cd apps/web
npm run dev
```

Acesse:
- Frontend: `http://localhost:3000`
- API: `http://localhost:3001`
- Swagger: `http://localhost:3001/docs`

---

## Usuários de Demonstração

| E-mail | Senha | Perfil |
|---|---|---|
| `superadmin@demo.com` | `Demo@2025!` | Super Admin |
| `admin@demo.com` | `Demo@2025!` | Admin |
| `analista@demo.com` | `Demo@2025!` | Analista |
| `aprovador@demo.com` | `Demo@2025!` | Aprovador |
| `dpo@demo.com` | `Demo@2025!` | Encarregado de Dados |
| `leitura@demo.com` | `Demo@2025!` | Leitura |

---

## Módulos do Sistema

| Módulo | Descrição | Status |
|---|---|---|
| Auth | Login, JWT, MFA (preparado), RBAC | ✅ MVP |
| KYC | Clientes PF/PJ — CRUD, workflow, risco | ✅ MVP |
| KYE | Colaboradores — cadastro, validação | ✅ MVP |
| KYS | Fornecedores — homologação, docs | ✅ MVP |
| Documents | Upload, checklist, vencimento | ✅ MVP |
| Imports | CSV/XLSX/JSON, validação, rollback | ✅ MVP |
| Audit | Trilha append-only, particionada | ✅ MVP |
| Privacy/LGPD | DSR, localização, consentimento | ✅ MVP |
| Dashboard | KPIs operacionais | ✅ MVP |
| Reports | Relatórios operacionais | ✅ MVP |
| Users | Gestão de usuários e perfis | ✅ MVP |
| Settings | Parametrização do sistema | ✅ MVP |
| Alerts | Notificações e tarefas | ✅ MVP |

---

## Perfis e Permissões (RBAC)

| Perfil | Descrição |
|---|---|
| Super Admin | Acesso total ao sistema |
| Admin | Gestão de usuários, configurações e operação |
| Analista | Cadastro, análise e importação |
| Aprovador | Aprovação/reprovação de cadastros |
| Leitura | Visualização apenas |
| Auditoria | Acesso a logs, relatórios e trilha |
| DPO | Módulo LGPD, relatórios de privacidade |

---

## API Endpoints

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/v1/auth/login` | Login |
| POST | `/v1/auth/logout` | Logout |
| GET/POST | `/v1/kyc/customers` | Listar/Criar clientes |
| GET/PATCH/DELETE | `/v1/kyc/customers/:id` | Detalhe/Editar/Excluir |
| POST | `/v1/kyc/customers/:id/approve` | Aprovar |
| POST | `/v1/kyc/customers/:id/reject` | Reprovar |
| PUT | `/v1/kyc/customers/:id/risk` | Alterar risco |
| GET/POST | `/v1/kye/employees` | Colaboradores |
| POST | `/v1/kye/employees/:id/approve` | Validar colaborador |
| GET/POST | `/v1/kys/suppliers` | Fornecedores |
| POST | `/v1/kys/suppliers/:id/homologate` | Homologar |
| GET | `/v1/kys/suppliers/expiring-docs` | Docs vencendo |
| POST | `/v1/documents/upload` | Upload de documento |
| GET/POST | `/v1/imports` | Importações |
| GET | `/v1/audit/logs` | Trilha de auditoria |
| GET/POST | `/v1/privacy/requests` | Solicitações LGPD |
| GET | `/v1/privacy/locate/:doc` | Localizar titular |
| GET | `/v1/dashboard` | KPIs |
| GET | `/v1/users` | Usuários |
| GET | `/v1/settings` | Configurações |
| GET | `/v1/reports` | Relatórios |
| GET | `/v1/alerts` | Alertas |
| GET | `/health` | Health check |

Documentação completa: [docs/openapi.yaml](docs/openapi.yaml)

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 14, React 18, Tailwind CSS, Zustand, SWR |
| Backend | NestJS 10, Passport JWT, class-validator |
| Banco | PostgreSQL 16 (particionado), Prisma ORM |
| Cache | Redis 7 |
| Storage | MinIO (S3-compatible) |
| Filas | BullMQ (preparado) |
| Infra | Docker, Docker Compose, Turborepo |

---

## Segurança e Privacidade

- RBAC com mínimo privilégio
- JWT com refresh token
- MFA preparado (TOTP)
- Criptografia em trânsito (HTTPS)
- Criptografia de campos sensíveis (AES-256)
- Mascaramento de CPF/CNPJ
- Trilha de auditoria append-only e particionada
- Timeout de sessão
- Rate limiting
- Retenção parametrizável (LGPD)
- Soft delete em todas as entidades
- Privacy by design

---

## Roadmap

| Sprint | Duração | Entrega |
|---|---|---|
| S0 — Infra | 1 semana | Docker, CI/CD, Prisma, estrutura |
| S1 — Auth | 2 semanas | Login, MFA, RBAC |
| S2 — KYC | 3 semanas | CRUD PF/PJ, workflow, docs |
| S3 — KYE + KYS | 2 semanas | Módulos completos |
| S4 — Busca | 1 semana | Filtros, FTS, filtros salvos |
| S5 — Importação | 2 semanas | CSV/XLSX, rollback |
| S6 — Audit + LGPD | 2 semanas | Trilha, relatório, DSR |
| S7 — Dashboard | 2 semanas | KPIs, relatórios, exports |
| S8 — Alertas + Score | 1 semana | Score manual, alertas |
| S9 — QA + Hardening | 2 semanas | Testes, pentest, docs |

---

## Licença

Proprietária — uso interno corporativo.
