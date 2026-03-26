# Sirius — Guia de Instalação

---

## Pré-requisitos

| Software | Versão | Verificação |
|---|---|---|
| Node.js | 20.x LTS | `node --version` |
| npm | 10.x | `npm --version` |
| Docker | 24.x | `docker --version` |
| Docker Compose | 2.x | `docker compose version` |
| Git | 2.x | `git --version` |

---

## 1. Clone do repositório

```bash
git clone https://github.com/cybervanguardtechnologies/Sirius.git
cd Sirius
```

---

## 2. Configuração de variáveis de ambiente

```bash
# Copiar templates
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

### Gerar segredos seguros

```bash
# JWT Secret (64 bytes)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Field Encryption Key (32 bytes)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Atualize os valores em `apps/api/.env`:

```env
JWT_SECRET="<valor gerado acima>"
FIELD_ENCRYPTION_KEY="<valor gerado acima>"
```

---

## 3. Infraestrutura (Docker)

```bash
# Subir PostgreSQL, Redis e MinIO
docker compose up -d

# Verificar status
docker compose ps

# Verificar logs
docker compose logs -f
```

### Serviços disponíveis

| Serviço | URL | Credenciais |
|---|---|---|
| PostgreSQL | `localhost:5432` | `kyc_user` / `kyc_pass` |
| Redis | `localhost:6379` | — |
| MinIO Console | `http://localhost:9001` | `minio_admin` / `minio_password` |
| MinIO API | `http://localhost:9000` | — |

---

## 4. Instalação de dependências

```bash
npm install
```

---

## 5. Banco de dados

```bash
cd apps/api

# Gerar cliente Prisma
npx prisma generate

# Executar migrations
npx prisma migrate dev --name init

# Popular dados iniciais
npx prisma db seed
```

### Dados criados pelo seed

| Entidade | Quantidade |
|---|---|
| Tenant demo | 1 |
| Perfis de sistema | 7 |
| Permissões | 78 |
| Usuários demo | 6 |
| Tipos de documento | 13 |
| Lookup tables | 18 |
| Clientes KYC (PF) | 5 |
| Clientes KYC (PJ) | 3 |
| Colaboradores KYE | 3 |
| Fornecedores KYS | 4 |
| Políticas de retenção | 4 |

---

## 6. Execução em desenvolvimento

### Backend (NestJS)

```bash
cd apps/api
npm run start:dev
```

- API: `http://localhost:3001`
- Swagger: `http://localhost:3001/docs`

### Frontend (Next.js)

```bash
cd apps/web
npm run dev
```

- Frontend: `http://localhost:3000`

---

## 7. Contas de demonstração

| E-mail | Senha | Perfil |
|---|---|---|
| superadmin@demo.com | Demo@2025! | Super Admin |
| admin@demo.com | Demo@2025! | Admin |
| analista@demo.com | Demo@2025! | Analista |
| aprovador@demo.com | Demo@2025! | Aprovador |
| dpo@demo.com | Demo@2025! | DPO |
| leitura@demo.com | Demo@2025! | Leitura |

---

## 8. Deploy em produção

### Via Docker Compose

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

### Checklist de produção

- [ ] Gerar JWT_SECRET seguro (64+ bytes)
- [ ] Gerar FIELD_ENCRYPTION_KEY seguro (32 bytes)
- [ ] Configurar CORS_ORIGINS com domínios reais
- [ ] Configurar APP_ENV=production
- [ ] Habilitar HTTPS com certificado válido
- [ ] Configurar backup automático do PostgreSQL
- [ ] Configurar SMTP para notificações por e-mail
- [ ] Configurar políticas de retenção do MinIO
- [ ] Revisar e restringir permissões de rede
- [ ] Habilitar monitoramento e alertas

---

## 9. Solução de problemas

### PostgreSQL não conecta
```bash
docker compose ps
docker compose logs postgres
docker compose restart postgres
```

### Erro de migration
```bash
cd apps/api
npx prisma migrate reset    # CUIDADO: apaga todos os dados
npx prisma migrate dev
```

### Redis connection refused
```bash
docker compose restart redis
```

### MinIO não acessível
```bash
docker compose restart minio
# Console: http://localhost:9001
```

### Prisma não encontra schema
```bash
cd apps/api
npx prisma generate
npx prisma db push
```

---

## 10. Scripts úteis

| Script | Descrição |
|---|---|
| `npm run dev` | Iniciar todos os apps em desenvolvimento |
| `npm run build` | Build de produção |
| `npm run lint` | Verificação de código |
| `npm run test` | Executar testes |
| `npm run db:generate` | Gerar cliente Prisma |
| `npm run db:migrate` | Executar migrations |
| `npm run db:seed` | Popular dados iniciais |
| `npm run db:reset` | Reset completo do banco |
| `npm run docker:up` | Subir infraestrutura |
| `npm run docker:down` | Parar infraestrutura |

---

*Sirius Platform v1.0 — Guia de Instalação*
