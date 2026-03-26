-- =============================================================================
-- SIRIUS · KYC · KYE · KYS PLATFORM — PostgreSQL DDL
-- Version: 1.0  |  Engine: PostgreSQL 16  |  Convention: snake_case, UUID PK
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE entity_type      AS ENUM ('PF', 'PJ');
CREATE TYPE module_type      AS ENUM ('KYC', 'KYE', 'KYS');
CREATE TYPE risk_level       AS ENUM ('BAIXO', 'MEDIO', 'ALTO', 'CRITICO');
CREATE TYPE record_status    AS ENUM (
  'RASCUNHO', 'EM_ANALISE', 'PENDENTE_DOCS', 'PENDENTE_COMPLEMENTACAO',
  'PENDENTE_APROVACAO', 'APROVADO', 'APROVADO_RESSALVAS',
  'REPROVADO', 'BLOQUEADO', 'ARQUIVADO', 'INATIVO'
);
CREATE TYPE employment_type  AS ENUM ('CLT', 'PJ', 'ESTAGIO', 'TERCEIRO', 'TEMPORARIO');
CREATE TYPE criticality      AS ENUM ('BAIXO', 'MEDIO', 'ALTO', 'CRITICO');
CREATE TYPE doc_status       AS ENUM ('ATIVO', 'VENCIDO', 'SUBSTITUIDO', 'EXCLUIDO');
CREATE TYPE request_type     AS ENUM (
  'ACESSO', 'CORRECAO', 'ELIMINACAO', 'PORTABILIDADE',
  'REVOGACAO_CONSENTIMENTO', 'OPOSICAO', 'RESTRICAO', 'ANONIMIZACAO'
);
CREATE TYPE request_status   AS ENUM ('ABERTA', 'EM_ANALISE', 'RESPONDIDA', 'ENCERRADA', 'CANCELADA');
CREATE TYPE import_status    AS ENUM ('AGUARDANDO', 'PROCESSANDO', 'CONCLUIDO', 'ERRO', 'REVERTIDO');
CREATE TYPE import_format    AS ENUM ('CSV', 'XLSX', 'JSON', 'API');
CREATE TYPE log_action       AS ENUM (
  'LOGIN', 'LOGOUT', 'LOGIN_FALHA', 'MFA_SUCESSO', 'MFA_FALHA',
  'CRIAR', 'EDITAR', 'VISUALIZAR', 'EXCLUIR', 'RESTAURAR',
  'APROVAR', 'REPROVAR', 'BLOQUEAR', 'ARQUIVAR',
  'UPLOAD_DOC', 'DOWNLOAD_DOC', 'EXPORTAR', 'IMPORTAR',
  'ALTERAR_STATUS', 'ALTERAR_RISCO', 'ALTERAR_PERMISSAO',
  'ATENDER_LGPD', 'ANONIMIZAR', 'ELIMINAR_DADOS',
  'ALTERAR_CONFIG', 'ALTERAR_POLITICA'
);
CREATE TYPE score_method     AS ENUM ('MANUAL', 'AUTOMATICO', 'HIBRIDO');
CREATE TYPE legal_basis      AS ENUM (
  'CONSENTIMENTO', 'CONTRATO', 'OBRIGACAO_LEGAL',
  'INTERESSE_LEGITIMO', 'PROTECAO_CREDITO', 'TUTELA_SAUDE', 'OUTRO'
);

-- =============================================================================
-- TENANTS
-- =============================================================================

CREATE TABLE tenants (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(200) NOT NULL,
  slug          VARCHAR(100) NOT NULL UNIQUE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  settings      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- USERS & ACCESS
-- =============================================================================

CREATE TABLE users (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id          UUID NOT NULL REFERENCES tenants(id),
  name               VARCHAR(200) NOT NULL,
  email              VARCHAR(200) NOT NULL,
  password_hash      TEXT NOT NULL,
  mfa_secret         TEXT,
  mfa_enabled        BOOLEAN NOT NULL DEFAULT FALSE,
  is_active          BOOLEAN NOT NULL DEFAULT TRUE,
  force_pwd_change   BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at      TIMESTAMPTZ,
  pwd_changed_at     TIMESTAMPTZ,
  failed_attempts    SMALLINT NOT NULL DEFAULT 0,
  locked_until       TIMESTAMPTZ,
  created_by         UUID REFERENCES users(id),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at         TIMESTAMPTZ,
  CONSTRAINT uq_users_email_tenant UNIQUE (email, tenant_id)
);

CREATE TABLE roles (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID REFERENCES tenants(id),
  name          VARCHAR(100) NOT NULL,
  description   TEXT,
  is_system     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE permissions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action        VARCHAR(100) NOT NULL,
  resource      VARCHAR(100) NOT NULL,
  description   TEXT,
  CONSTRAINT uq_permissions UNIQUE (action, resource)
);

CREATE TABLE role_permissions (
  role_id       UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id       UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  granted_by    UUID REFERENCES users(id),
  granted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at    TIMESTAMPTZ,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE user_scope_rules (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scope_type    VARCHAR(50) NOT NULL,
  scope_value   VARCHAR(200) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE refresh_tokens (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash    TEXT NOT NULL UNIQUE,
  ip_address    INET,
  user_agent    TEXT,
  expires_at    TIMESTAMPTZ NOT NULL,
  revoked_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ADDRESSES
-- =============================================================================

CREATE TABLE addresses (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  street        VARCHAR(300) NOT NULL,
  number        VARCHAR(20),
  complement    VARCHAR(100),
  district      VARCHAR(100),
  city          VARCHAR(100) NOT NULL,
  state         CHAR(2) NOT NULL,
  zip_code      VARCHAR(10) NOT NULL,
  country       CHAR(2) NOT NULL DEFAULT 'BR',
  latitude      DECIMAL(10,8),
  longitude     DECIMAL(11,8),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- MAIN ENTITIES
-- =============================================================================

CREATE TABLE persons (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  type            entity_type NOT NULL,
  module          module_type NOT NULL DEFAULT 'KYC',
  status          record_status NOT NULL DEFAULT 'RASCUNHO',
  risk_level      risk_level NOT NULL DEFAULT 'BAIXO',
  risk_score      SMALLINT CHECK (risk_score BETWEEN 0 AND 100),
  score_method    score_method,
  score_reason    TEXT,
  version         INTEGER NOT NULL DEFAULT 1,
  assigned_to     UUID REFERENCES users(id),
  approved_by     UUID REFERENCES users(id),
  approved_at     TIMESTAMPTZ,
  last_review_at  TIMESTAMPTZ,
  next_review_at  TIMESTAMPTZ,
  notes           TEXT,
  tags            TEXT[],
  search_text     TEXT,
  created_by      UUID NOT NULL REFERENCES users(id),
  updated_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE TABLE persons_pf (
  person_id          UUID PRIMARY KEY REFERENCES persons(id) ON DELETE CASCADE,
  nome_completo      VARCHAR(200) NOT NULL,
  cpf                VARCHAR(14) NOT NULL,
  rg                 VARCHAR(30),
  rg_expedidor       VARCHAR(20),
  data_nascimento    DATE NOT NULL,
  nacionalidade      VARCHAR(60) NOT NULL DEFAULT 'Brasileira',
  email              VARCHAR(200),
  telefone           VARCHAR(20),
  profissao          VARCHAR(100),
  renda_estimada     DECIMAL(15,2),
  origem_recursos    TEXT,
  is_pep             BOOLEAN NOT NULL DEFAULT FALSE,
  pep_descricao      TEXT,
  restricted_lists   JSONB NOT NULL DEFAULT '[]',
  address_id         UUID REFERENCES addresses(id)
);

CREATE TABLE persons_pj (
  person_id           UUID PRIMARY KEY REFERENCES persons(id) ON DELETE CASCADE,
  razao_social        VARCHAR(300) NOT NULL,
  nome_fantasia       VARCHAR(200),
  cnpj                VARCHAR(18) NOT NULL,
  inscricao_estadual  VARCHAR(30),
  inscricao_municipal VARCHAR(30),
  natureza_juridica   VARCHAR(100),
  cnae_principal      VARCHAR(10),
  cnaes_secundarios   TEXT[],
  data_abertura       DATE,
  email               VARCHAR(200),
  telefone            VARCHAR(20),
  faturamento_estimado DECIMAL(15,2),
  origem_recursos     TEXT,
  representantes      JSONB NOT NULL DEFAULT '[]',
  address_id          UUID REFERENCES addresses(id)
);

CREATE TABLE beneficial_owners (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_id     UUID NOT NULL,
  entity_type   VARCHAR(20) NOT NULL,
  nome          VARCHAR(200) NOT NULL,
  cpf           VARCHAR(14),
  cnpj          VARCHAR(18),
  participacao  DECIMAL(5,2),
  role          VARCHAR(100),
  is_pep        BOOLEAN NOT NULL DEFAULT FALSE,
  pep_descricao TEXT,
  is_beneficial BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- KYE — EMPLOYEES
-- =============================================================================

CREATE TABLE employees (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  person_id             UUID REFERENCES persons(id),
  nome                  VARCHAR(200) NOT NULL,
  cpf                   VARCHAR(14) NOT NULL,
  registration_id       VARCHAR(50) NOT NULL,
  position              VARCHAR(100) NOT NULL,
  department            VARCHAR(100),
  manager_id            UUID REFERENCES users(id),
  hire_date             DATE NOT NULL,
  employment_type       employment_type NOT NULL,
  email                 VARCHAR(200),
  phone                 VARCHAR(20),
  address_id            UUID REFERENCES addresses(id),
  conflict_of_interest  BOOLEAN NOT NULL DEFAULT FALSE,
  coi_description       TEXT,
  is_pep                BOOLEAN NOT NULL DEFAULT FALSE,
  pep_descricao         TEXT,
  background_check      JSONB NOT NULL DEFAULT '{}',
  trainings             JSONB NOT NULL DEFAULT '[]',
  policy_acceptance     JSONB NOT NULL DEFAULT '[]',
  status                record_status NOT NULL DEFAULT 'RASCUNHO',
  risk_level            risk_level NOT NULL DEFAULT 'BAIXO',
  risk_score            SMALLINT,
  version               INTEGER NOT NULL DEFAULT 1,
  notes                 TEXT,
  tags                  TEXT[],
  search_text           TEXT,
  assigned_to           UUID REFERENCES users(id),
  approved_by           UUID REFERENCES users(id),
  approved_at           TIMESTAMPTZ,
  last_review_at        TIMESTAMPTZ,
  next_review_at        TIMESTAMPTZ,
  termination_date      DATE,
  created_by            UUID NOT NULL REFERENCES users(id),
  updated_by            UUID REFERENCES users(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at            TIMESTAMPTZ
);

-- =============================================================================
-- KYS — SUPPLIERS
-- =============================================================================

CREATE TABLE suppliers (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  person_id             UUID REFERENCES persons(id),
  razao_social          VARCHAR(300) NOT NULL,
  cnpj                  VARCHAR(18) NOT NULL,
  supplier_type         VARCHAR(100),
  category              VARCHAR(100),
  criticality           criticality NOT NULL DEFAULT 'BAIXO',
  main_contact          VARCHAR(200),
  email                 VARCHAR(200),
  phone                 VARCHAR(20),
  address_id            UUID REFERENCES addresses(id),
  bank_data_enc         BYTEA,
  is_pep                BOOLEAN NOT NULL DEFAULT FALSE,
  restricted_lists      JSONB NOT NULL DEFAULT '[]',
  sanctions             JSONB NOT NULL DEFAULT '[]',
  risk_score            SMALLINT CHECK (risk_score BETWEEN 0 AND 100),
  score_method          score_method,
  score_reason          TEXT,
  status                record_status NOT NULL DEFAULT 'RASCUNHO',
  version               INTEGER NOT NULL DEFAULT 1,
  notes                 TEXT,
  tags                  TEXT[],
  search_text           TEXT,
  doc_expiry_at         DATE,
  homologated_by        UUID REFERENCES users(id),
  homologated_at        TIMESTAMPTZ,
  last_review_at        TIMESTAMPTZ,
  next_review_at        TIMESTAMPTZ,
  created_by            UUID NOT NULL REFERENCES users(id),
  updated_by            UUID REFERENCES users(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at            TIMESTAMPTZ
);

-- =============================================================================
-- DOCUMENTS
-- =============================================================================

CREATE TABLE document_types (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id           UUID REFERENCES tenants(id),
  name                VARCHAR(100) NOT NULL,
  description         TEXT,
  required_for        TEXT[],
  allowed_extensions  TEXT[] NOT NULL DEFAULT ARRAY['pdf','jpg','png'],
  max_size_mb         SMALLINT NOT NULL DEFAULT 10,
  has_expiry          BOOLEAN NOT NULL DEFAULT FALSE,
  is_mandatory        BOOLEAN NOT NULL DEFAULT FALSE,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE documents (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  entity_id     UUID NOT NULL,
  entity_type   VARCHAR(20) NOT NULL,
  doc_type_id   UUID NOT NULL REFERENCES document_types(id),
  filename      VARCHAR(300) NOT NULL,
  storage_key   TEXT NOT NULL,
  mime_type     VARCHAR(100) NOT NULL,
  size_bytes    BIGINT NOT NULL,
  checksum_sha  TEXT NOT NULL,
  issued_at     DATE,
  expires_at    DATE,
  version       INTEGER NOT NULL DEFAULT 1,
  status        doc_status NOT NULL DEFAULT 'ATIVO',
  uploaded_by   UUID NOT NULL REFERENCES users(id),
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ
);

-- =============================================================================
-- WORKFLOW
-- =============================================================================

CREATE TABLE workflows (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  entity_type   VARCHAR(20) NOT NULL,
  name          VARCHAR(100) NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE workflow_steps (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id           UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
  name                  VARCHAR(100) NOT NULL,
  status_code           record_status NOT NULL,
  description           TEXT,
  is_initial            BOOLEAN NOT NULL DEFAULT FALSE,
  is_final              BOOLEAN NOT NULL DEFAULT FALSE,
  sla_hours             INTEGER,
  requires_dual_approval BOOLEAN NOT NULL DEFAULT FALSE,
  allowed_roles         TEXT[],
  sort_order            SMALLINT NOT NULL DEFAULT 0
);

CREATE TABLE workflow_transitions (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id               UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
  from_step_id              UUID NOT NULL REFERENCES workflow_steps(id),
  to_step_id                UUID NOT NULL REFERENCES workflow_steps(id),
  allowed_roles             TEXT[] NOT NULL DEFAULT '{}',
  requires_justification    BOOLEAN NOT NULL DEFAULT FALSE,
  condition_expression      TEXT,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cases (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  entity_id       UUID NOT NULL,
  entity_type     VARCHAR(20) NOT NULL,
  workflow_id     UUID NOT NULL REFERENCES workflows(id),
  current_step_id UUID NOT NULL REFERENCES workflow_steps(id),
  assigned_to     UUID REFERENCES users(id),
  sla_due_at      TIMESTAMPTZ,
  priority        SMALLINT NOT NULL DEFAULT 3,
  created_by      UUID NOT NULL REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE case_history (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id         UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  from_step_id    UUID REFERENCES workflow_steps(id),
  to_step_id      UUID NOT NULL REFERENCES workflow_steps(id),
  actor_id        UUID NOT NULL REFERENCES users(id),
  action          VARCHAR(50) NOT NULL,
  comment         TEXT,
  justification   TEXT,
  metadata        JSONB NOT NULL DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- IMPORTS
-- =============================================================================

CREATE TABLE import_batches (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  name            VARCHAR(200) NOT NULL,
  entity_type     VARCHAR(20) NOT NULL,
  format          import_format NOT NULL,
  source_filename VARCHAR(300),
  storage_key     TEXT,
  status          import_status NOT NULL DEFAULT 'AGUARDANDO',
  total_rows      INTEGER NOT NULL DEFAULT 0,
  success_rows    INTEGER NOT NULL DEFAULT 0,
  error_rows      INTEGER NOT NULL DEFAULT 0,
  skipped_rows    INTEGER NOT NULL DEFAULT 0,
  column_mapping  JSONB NOT NULL DEFAULT '{}',
  options         JSONB NOT NULL DEFAULT '{}',
  imported_by     UUID NOT NULL REFERENCES users(id),
  started_at      TIMESTAMPTZ,
  finished_at     TIMESTAMPTZ,
  rolled_back_at  TIMESTAMPTZ,
  rolled_back_by  UUID REFERENCES users(id),
  error_summary   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE import_errors (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id        UUID NOT NULL REFERENCES import_batches(id) ON DELETE CASCADE,
  row_number      INTEGER NOT NULL,
  field           VARCHAR(100),
  error_code      VARCHAR(50) NOT NULL,
  error_message   TEXT NOT NULL,
  raw_data        JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- AUDIT LOGS — APPEND-ONLY, PARTITIONED
-- =============================================================================

CREATE TABLE audit_logs (
  id            UUID NOT NULL DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL,
  actor_id      UUID,
  actor_email   VARCHAR(200),
  actor_role    VARCHAR(100),
  action        log_action NOT NULL,
  module        VARCHAR(50) NOT NULL,
  entity_id     UUID,
  entity_type   VARCHAR(50),
  entity_ref    VARCHAR(100),
  ip_address    INET,
  user_agent    TEXT,
  purpose       TEXT,
  legal_basis   legal_basis,
  result        VARCHAR(20) NOT NULL DEFAULT 'SUCESSO',
  metadata      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_logs_2025_01 PARTITION OF audit_logs FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE audit_logs_2025_02 PARTITION OF audit_logs FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
CREATE TABLE audit_logs_2025_03 PARTITION OF audit_logs FOR VALUES FROM ('2025-03-01') TO ('2025-04-01');
CREATE TABLE audit_logs_2025_04 PARTITION OF audit_logs FOR VALUES FROM ('2025-04-01') TO ('2025-05-01');
CREATE TABLE audit_logs_2025_05 PARTITION OF audit_logs FOR VALUES FROM ('2025-05-01') TO ('2025-06-01');
CREATE TABLE audit_logs_2025_06 PARTITION OF audit_logs FOR VALUES FROM ('2025-06-01') TO ('2025-07-01');
CREATE TABLE audit_logs_2025_07 PARTITION OF audit_logs FOR VALUES FROM ('2025-07-01') TO ('2025-08-01');
CREATE TABLE audit_logs_2025_08 PARTITION OF audit_logs FOR VALUES FROM ('2025-08-01') TO ('2025-09-01');
CREATE TABLE audit_logs_2025_09 PARTITION OF audit_logs FOR VALUES FROM ('2025-09-01') TO ('2025-10-01');
CREATE TABLE audit_logs_2025_10 PARTITION OF audit_logs FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');
CREATE TABLE audit_logs_2025_11 PARTITION OF audit_logs FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');
CREATE TABLE audit_logs_2025_12 PARTITION OF audit_logs FOR VALUES FROM ('2025-12-01') TO ('2026-01-01');
CREATE TABLE audit_logs_2026_01 PARTITION OF audit_logs FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
CREATE TABLE audit_logs_2026_02 PARTITION OF audit_logs FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
CREATE TABLE audit_logs_2026_03 PARTITION OF audit_logs FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');
CREATE TABLE audit_logs_2026_04 PARTITION OF audit_logs FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');
CREATE TABLE audit_logs_2026_05 PARTITION OF audit_logs FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
CREATE TABLE audit_logs_2026_06 PARTITION OF audit_logs FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');
CREATE TABLE audit_logs_default PARTITION OF audit_logs DEFAULT;

CREATE TABLE access_logs (
  id            UUID NOT NULL DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL,
  actor_id      UUID NOT NULL,
  entity_id     UUID NOT NULL,
  entity_type   VARCHAR(50) NOT NULL,
  field_name    VARCHAR(100),
  action        VARCHAR(20) NOT NULL,
  legal_basis   legal_basis NOT NULL,
  purpose       TEXT NOT NULL,
  ip_address    INET,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

CREATE TABLE access_logs_default PARTITION OF access_logs DEFAULT;

-- =============================================================================
-- LGPD / PRIVACY
-- =============================================================================

CREATE TABLE data_subject_requests (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  subject_name    VARCHAR(200) NOT NULL,
  subject_doc     VARCHAR(20) NOT NULL,
  subject_email   VARCHAR(200),
  subject_phone   VARCHAR(20),
  request_type    request_type NOT NULL,
  channel         VARCHAR(50) NOT NULL,
  description     TEXT,
  status          request_status NOT NULL DEFAULT 'ABERTA',
  received_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deadline_at     TIMESTAMPTZ,
  assigned_to     UUID REFERENCES users(id),
  resolved_at     TIMESTAMPTZ,
  resolved_by     UUID REFERENCES users(id),
  resolution      TEXT,
  legal_basis_for_refusal TEXT,
  evidence_path   TEXT,
  metadata        JSONB NOT NULL DEFAULT '{}',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE consent_records (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  entity_id     UUID NOT NULL,
  entity_type   VARCHAR(20) NOT NULL,
  purpose       TEXT NOT NULL,
  legal_basis   legal_basis NOT NULL,
  given_at      TIMESTAMPTZ,
  revoked_at    TIMESTAMPTZ,
  evidence      TEXT,
  recorded_by   UUID NOT NULL REFERENCES users(id),
  metadata      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE retention_policies (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID REFERENCES tenants(id),
  entity_type     VARCHAR(50) NOT NULL,
  data_category   VARCHAR(100) NOT NULL,
  retention_days  INTEGER NOT NULL,
  legal_basis     TEXT NOT NULL,
  legal_reference VARCHAR(200),
  disposal_method VARCHAR(100) NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ALERTS & TASKS
-- =============================================================================

CREATE TABLE alerts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  entity_id     UUID,
  entity_type   VARCHAR(50),
  alert_type    VARCHAR(100) NOT NULL,
  severity      VARCHAR(20) NOT NULL DEFAULT 'MEDIO',
  title         VARCHAR(200) NOT NULL,
  description   TEXT,
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  read_by       UUID REFERENCES users(id),
  read_at       TIMESTAMPTZ,
  expires_at    TIMESTAMPTZ,
  metadata      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE tasks (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  entity_id     UUID,
  entity_type   VARCHAR(50),
  assigned_to   UUID NOT NULL REFERENCES users(id),
  title         VARCHAR(200) NOT NULL,
  description   TEXT,
  due_at        TIMESTAMPTZ,
  completed_at  TIMESTAMPTZ,
  completed_by  UUID REFERENCES users(id),
  priority      SMALLINT NOT NULL DEFAULT 3,
  created_by    UUID NOT NULL REFERENCES users(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- SETTINGS
-- =============================================================================

CREATE TABLE settings (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  key           VARCHAR(200) NOT NULL,
  value         JSONB NOT NULL,
  description   TEXT,
  updated_by    UUID REFERENCES users(id),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_settings_tenant_key UNIQUE (tenant_id, key)
);

CREATE TABLE lookup_tables (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID REFERENCES tenants(id),
  table_name    VARCHAR(100) NOT NULL,
  code          VARCHAR(50) NOT NULL,
  label         VARCHAR(200) NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order    SMALLINT NOT NULL DEFAULT 0,
  metadata      JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_lookup_tenant_table_code UNIQUE (tenant_id, table_name, code)
);

CREATE TABLE reports (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  name          VARCHAR(200) NOT NULL,
  report_type   VARCHAR(100) NOT NULL,
  parameters    JSONB NOT NULL DEFAULT '{}',
  status        VARCHAR(20) NOT NULL DEFAULT 'AGUARDANDO',
  storage_key   TEXT,
  generated_by  UUID NOT NULL REFERENCES users(id),
  generated_at  TIMESTAMPTZ,
  expires_at    TIMESTAMPTZ,
  error_msg     TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- INDEXES
-- =============================================================================

CREATE UNIQUE INDEX uix_persons_pf_cpf ON persons_pf (cpf) WHERE EXISTS (SELECT 1 FROM persons p WHERE p.id = person_id AND p.deleted_at IS NULL);
CREATE UNIQUE INDEX uix_persons_pj_cnpj ON persons_pj (cnpj) WHERE EXISTS (SELECT 1 FROM persons p WHERE p.id = person_id AND p.deleted_at IS NULL);
CREATE UNIQUE INDEX uix_employees_reg_tenant ON employees (registration_id, tenant_id) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX uix_suppliers_cnpj_tenant ON suppliers (cnpj, tenant_id) WHERE deleted_at IS NULL;

CREATE INDEX idx_persons_tenant_status ON persons (tenant_id, status, deleted_at);
CREATE INDEX idx_persons_tenant_risk ON persons (tenant_id, risk_level, deleted_at);
CREATE INDEX idx_persons_assigned ON persons (assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_persons_next_review ON persons (next_review_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_tenant_status ON employees (tenant_id, status, deleted_at);
CREATE INDEX idx_suppliers_tenant_status ON suppliers (tenant_id, status, deleted_at);
CREATE INDEX idx_suppliers_criticality ON suppliers (tenant_id, criticality, deleted_at);
CREATE INDEX idx_suppliers_doc_expiry ON suppliers (doc_expiry_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_documents_entity ON documents (entity_id, entity_type, status);
CREATE INDEX idx_documents_expiry ON documents (expires_at) WHERE deleted_at IS NULL;
CREATE INDEX idx_alerts_tenant_read ON alerts (tenant_id, is_read, created_at);
CREATE INDEX idx_dsr_tenant_status ON data_subject_requests (tenant_id, status, deadline_at);
CREATE INDEX idx_cases_entity ON cases (entity_id, entity_type);
CREATE INDEX idx_cases_assigned ON cases (assigned_to, sla_due_at);
CREATE INDEX idx_audit_actor_date ON audit_logs (actor_id, created_at);
CREATE INDEX idx_audit_entity ON audit_logs (entity_id, entity_type, created_at);
CREATE INDEX idx_audit_tenant_date ON audit_logs (tenant_id, created_at);

CREATE INDEX idx_persons_fts ON persons USING GIN (to_tsvector('portuguese', COALESCE(search_text, '')));
CREATE INDEX idx_employees_fts ON employees USING GIN (to_tsvector('portuguese', COALESCE(search_text, '')));
CREATE INDEX idx_suppliers_fts ON suppliers USING GIN (to_tsvector('portuguese', COALESCE(search_text, '')));
CREATE INDEX idx_pf_cpf_trgm ON persons_pf USING GIN (cpf gin_trgm_ops);
CREATE INDEX idx_pj_cnpj_trgm ON persons_pj USING GIN (cnpj gin_trgm_ops);

-- =============================================================================
-- FUNCTIONS & TRIGGERS
-- =============================================================================

CREATE OR REPLACE FUNCTION fn_set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['tenants','users','persons','employees','suppliers','addresses','cases','workflows','settings','retention_policies','reports','data_subject_requests','consent_records'] LOOP
    EXECUTE format('CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON %s FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at()', tbl, tbl);
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION fn_increment_version() RETURNS TRIGGER AS $$
BEGIN NEW.version = OLD.version + 1; RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_persons_version BEFORE UPDATE ON persons FOR EACH ROW EXECUTE FUNCTION fn_increment_version();
CREATE TRIGGER trg_employees_version BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION fn_increment_version();
CREATE TRIGGER trg_suppliers_version BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION fn_increment_version();

CREATE OR REPLACE FUNCTION fn_update_persons_search() RETURNS TRIGGER AS $$
BEGIN
  NEW.search_text = COALESCE(NEW.notes, '') || ' ' || COALESCE(array_to_string(NEW.tags, ' '), '');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_persons_search BEFORE INSERT OR UPDATE ON persons FOR EACH ROW EXECUTE FUNCTION fn_update_persons_search();

-- =============================================================================
-- SEED DATA
-- =============================================================================

INSERT INTO tenants (id, name, slug) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Empresa Demo', 'demo');

INSERT INTO roles (id, name, description, is_system, tenant_id) VALUES
  ('10000000-0000-0000-0000-000000000001', 'super_admin',  'Super Administrador',  TRUE, NULL),
  ('10000000-0000-0000-0000-000000000002', 'admin',        'Administrador',        TRUE, NULL),
  ('10000000-0000-0000-0000-000000000003', 'analista',     'Analista',             TRUE, NULL),
  ('10000000-0000-0000-0000-000000000004', 'aprovador',    'Aprovador',            TRUE, NULL),
  ('10000000-0000-0000-0000-000000000005', 'leitura',      'Leitura',              TRUE, NULL),
  ('10000000-0000-0000-0000-000000000006', 'auditoria',    'Auditoria/Compliance', TRUE, NULL),
  ('10000000-0000-0000-0000-000000000007', 'dpo',          'Encarregado de Dados', TRUE, NULL);
