# Sirius — Política de Segurança e Hardening

---

## 1. Visão Geral

Este documento descreve as medidas de segurança implementadas na plataforma Sirius, incluindo controles técnicos, políticas de acesso e procedimentos de hardening.

---

## 2. Autenticação

### 2.1 Senhas

| Controle | Configuração |
|---|---|
| Algoritmo de hash | bcrypt |
| Rounds (custo) | 12 |
| Comprimento mínimo | 8 caracteres |
| Complexidade | Letras maiúsculas, minúsculas, números, especiais |
| Troca obrigatória | Configurável no primeiro acesso |

### 2.2 Bloqueio de conta

| Controle | Configuração |
|---|---|
| Tentativas antes do bloqueio | 5 |
| Duração do bloqueio | 30 minutos |
| Anti-enumeração | Resposta idêntica para credenciais inválidas e conta bloqueada |
| Desbloqueio manual | Disponível para administradores |

### 2.3 Tokens JWT

| Token | Expiração | Armazenamento |
|---|---|---|
| Access token | 15 minutos | Memória do cliente (não persistido) |
| Refresh token | 7 dias | Hash bcrypt no banco de dados |

### 2.4 MFA

- Preparado para TOTP (Time-based One-Time Password)
- Integração com Google Authenticator, Authy, etc.
- Ativação por perfil (configurável pelo administrador)

---

## 3. Autorização (RBAC)

### 3.1 Modelo

```
Usuário ──N:M── Roles ──N:M── Permissions (action + resource)
```

### 3.2 Perfis e permissões

| Ação | Super Admin | Admin | Analista | Aprovador | Leitura | Auditoria | DPO |
|---|---|---|---|---|---|---|---|
| Criar cadastro | ✓ | ✓ | ✓ | — | — | — | — |
| Editar cadastro | ✓ | ✓ | ✓ | — | — | — | — |
| Visualizar cadastro | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Aprovar/Reprovar | ✓ | ✓ | — | ✓ | — | — | — |
| Excluir (soft) | ✓ | ✓ | — | — | — | — | — |
| Importar | ✓ | ✓ | ✓ | — | — | — | — |
| Exportar | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ |
| Auditoria | ✓ | ✓ | — | — | — | ✓ | ✓ |
| LGPD | ✓ | — | — | — | — | — | ✓ |
| Configurações | ✓ | ✓ | — | — | — | — | — |
| Gestão de usuários | ✓ | ✓ | — | — | — | — | — |

### 3.3 Segregação de funções

- O **criador** de um registro **não pode aprovar** o mesmo registro
- Apenas **Super Admin** pode atribuir o perfil **Super Admin** a outros
- Alterações de perfil são registradas na trilha de auditoria com `granted_by`

---

## 4. Proteção contra Vulnerabilidades

### 4.1 SQL Injection

| Controle | Implementação |
|---|---|
| ORM parametrizado | Prisma Client (queries tipadas) |
| Raw queries seguras | `$queryRaw` com tagged templates (auto-parametrizado) |
| Proibição explícita | `$queryRawUnsafe` não utilizado em nenhum endpoint |
| Validação de input | UUIDs, datas e enums validados antes de queries |

### 4.2 XSS (Cross-Site Scripting)

| Controle | Implementação |
|---|---|
| CSP | `Content-Security-Policy` com `script-src 'self'` |
| Sanitização | `ValidationPipe` com `whitelist: true` |
| Encoding | JSON responses (sem HTML rendering no backend) |

### 4.3 CSRF

| Controle | Implementação |
|---|---|
| SameSite cookies | Cookies com `SameSite=Strict` |
| Bearer token | Autenticação via header (não cookie) |
| CORS restrito | Origens validadas contra allowlist |

### 4.4 Injection via parâmetros

| Parâmetro | Proteção |
|---|---|
| sort_by | `safeSortField()` — validação contra allowlist de colunas |
| sort_order | `safeSortOrder()` — apenas 'asc' ou 'desc' |
| page / limit | `safePagination()` — limites numéricos (max 100 por página) |
| action (audit) | Validação contra enum `ALLOWED_LOG_ACTIONS` |
| module (audit) | Validação contra enum `ALLOWED_MODULES` |
| UUIDs | Regex `^[0-9a-f]{8}-...` antes de passagem a queries |
| Datas | Regex ISO 8601 antes de passagem a queries |

---

## 5. Headers de Segurança

| Header | Valor | Propósito |
|---|---|---|
| `Content-Security-Policy` | Restritivo (ver seção 6.1) | Prevenir XSS e injeção |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` | Forçar HTTPS |
| `X-Content-Type-Options` | `nosniff` | Prevenir MIME sniffing |
| `X-Frame-Options` | Via CSP `frame-src 'none'` | Prevenir clickjacking |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Controlar vazamento de URL |
| `Cross-Origin-Embedder-Policy` | `require-corp` | Isolamento cross-origin |
| `Cross-Origin-Opener-Policy` | `same-origin` | Prevenir ataques via window |
| `Cross-Origin-Resource-Policy` | `same-origin` | Bloquear carregamento cross-origin |

---

## 6. Proteção de Dados

### 6.1 Dados em trânsito
- HTTPS obrigatório em produção (HSTS com preload)
- TLS 1.2+ recomendado

### 6.2 Dados em repouso
- Senhas: bcrypt com 12 rounds
- Refresh tokens: bcrypt hash no banco
- Dados bancários de fornecedores: campo `bank_data_enc` (BYTEA, AES-256)
- Chave de criptografia: variável `FIELD_ENCRYPTION_KEY`

### 6.3 Mascaramento
- CPF: `123.***.***-00`
- CNPJ: `12.***.***/****-90`
- Aplicado conforme perfil do usuário

### 6.4 Minimização
- Queries usam `select` explícito (nunca SELECT *)
- APIs retornam apenas campos necessários
- `password_hash` nunca incluído em respostas

---

## 7. Auditoria

### 7.1 Características da trilha

| Aspecto | Implementação |
|---|---|
| Imutabilidade | Insert-only (sem UPDATE/DELETE) |
| Particionamento | Por mês (RANGE) — melhor performance e retenção |
| Campos | actor, role, action, module, entity, IP, purpose, result, metadata |
| Acesso | Restrito a Super Admin, Admin, Auditoria, DPO |

### 7.2 Eventos registrados

Todas as 26 ações do enum `log_action` são registradas automaticamente por cada serviço.

---

## 8. Resposta a Erros

### 8.1 Em produção

- Stack traces **nunca** expostas ao cliente
- Erros internos retornam mensagem genérica: `"Erro interno do servidor"`
- Detalhes registrados no logger do servidor
- Mensagens de validação desabilitadas (`disableErrorMessages: true`)

### 8.2 Em desenvolvimento

- Stack traces e detalhes disponíveis para debugging
- Logger com nível `debug` habilitado

---

## 9. Swagger/OpenAPI

- **Desabilitado em produção** (`APP_ENV=production`)
- Disponível apenas em desenvolvimento em `/docs`
- Protegido por rede interna em ambientes de staging

---

## 10. Recomendações para Produção

| Item | Recomendação |
|---|---|
| JWT_SECRET | Gerar com `crypto.randomBytes(64).toString('hex')` |
| FIELD_ENCRYPTION_KEY | Chave AES-256 de 32 bytes em hex |
| CORS_ORIGINS | Apenas domínios conhecidos, sem wildcards |
| DATABASE_URL | Usar SSL: `?sslmode=require` |
| Redis | Habilitar AUTH e TLS |
| MinIO | Habilitar TLS e policies restritivas |
| Logs | Centralizar em serviço de log (ELK, Datadog, etc.) |
| Backups | PostgreSQL: pg_dump diário + WAL archiving |
| Certificados | Renovação automática (Let's Encrypt / cert-manager) |
| Dependências | Auditar com `npm audit` regularmente |
| Secrets | Usar vault (HashiCorp Vault, AWS Secrets Manager) |

---

*Sirius Platform v1.0 — Política de Segurança*
