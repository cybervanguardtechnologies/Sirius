import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const TENANT_ID = '00000000-0000-0000-0000-000000000001';

const ROLES = {
  super_admin: '10000000-0000-0000-0000-000000000001',
  admin: '10000000-0000-0000-0000-000000000002',
  analista: '10000000-0000-0000-0000-000000000003',
  aprovador: '10000000-0000-0000-0000-000000000004',
  leitura: '10000000-0000-0000-0000-000000000005',
  auditoria: '10000000-0000-0000-0000-000000000006',
  dpo: '10000000-0000-0000-0000-000000000007',
};

async function main() {
  console.log('🌱 Seeding database...');

  // Tenant
  await prisma.tenants.upsert({
    where: { id: TENANT_ID },
    update: {},
    create: { id: TENANT_ID, name: 'Empresa Demo', slug: 'demo' },
  });

  // Roles
  for (const [name, id] of Object.entries(ROLES)) {
    await prisma.roles.upsert({
      where: { id },
      update: {},
      create: { id, name, description: name.replace('_', ' '), is_system: true },
    });
  }

  // Permissions
  const resources = ['kyc_customer', 'kye_employee', 'kys_supplier', 'document', 'import', 'audit', 'privacy', 'user', 'role', 'setting', 'report', 'alert', 'workflow'];
  const actions = ['create', 'read', 'update', 'delete', 'approve', 'export'];

  for (const resource of resources) {
    for (const action of actions) {
      await prisma.permissions.upsert({
        where: { uq_permissions: { action: `${resource}:${action}`, resource } },
        update: {},
        create: { action: `${resource}:${action}`, resource, description: `${action} on ${resource}` },
      });
    }
  }

  // Users
  const passwordHash = await bcrypt.hash('Demo@2025!', 12);
  const users = [
    { email: 'superadmin@demo.com', name: 'Super Admin', role: 'super_admin' },
    { email: 'admin@demo.com', name: 'Admin Demo', role: 'admin' },
    { email: 'analista@demo.com', name: 'Ana Silva (Analista)', role: 'analista' },
    { email: 'aprovador@demo.com', name: 'Carlos Aprovador', role: 'aprovador' },
    { email: 'dpo@demo.com', name: 'Mariana DPO', role: 'dpo' },
    { email: 'leitura@demo.com', name: 'Leitor Demo', role: 'leitura' },
  ];

  for (const u of users) {
    const user = await prisma.users.upsert({
      where: { uq_users_email_tenant: { email: u.email, tenant_id: TENANT_ID } },
      update: {},
      create: { tenant_id: TENANT_ID, email: u.email, name: u.name, password_hash: passwordHash, is_active: true },
    });

    await prisma.user_roles.upsert({
      where: { user_id_role_id: { user_id: user.id, role_id: ROLES[u.role as keyof typeof ROLES] } },
      update: {},
      create: { user_id: user.id, role_id: ROLES[u.role as keyof typeof ROLES] },
    });
  }

  const analista = await prisma.users.findFirst({ where: { email: 'analista@demo.com' } });

  // Document Types
  const docTypes = [
    { name: 'RG / Identidade', required_for: ['KYC_PF', 'KYE'], has_expiry: false, is_mandatory: true },
    { name: 'CPF', required_for: ['KYC_PF', 'KYE'], has_expiry: false, is_mandatory: true },
    { name: 'Comprovante de Endereço', required_for: ['KYC_PF', 'KYC_PJ', 'KYE', 'KYS'], has_expiry: true, is_mandatory: true },
    { name: 'Contrato Social', required_for: ['KYC_PJ', 'KYS'], has_expiry: false, is_mandatory: true },
    { name: 'Cartão CNPJ', required_for: ['KYC_PJ', 'KYS'], has_expiry: false, is_mandatory: true },
    { name: 'Certidão Negativa Federal', required_for: ['KYS'], has_expiry: true, is_mandatory: true },
    { name: 'Certidão Negativa Estadual', required_for: ['KYS'], has_expiry: true, is_mandatory: false },
    { name: 'Certidão Negativa Municipal', required_for: ['KYS'], has_expiry: true, is_mandatory: false },
    { name: 'Certidão Negativa Trabalhista', required_for: ['KYS'], has_expiry: true, is_mandatory: true },
    { name: 'FGTS (CRF)', required_for: ['KYS'], has_expiry: true, is_mandatory: true },
    { name: 'Balanço Patrimonial', required_for: ['KYC_PJ', 'KYS'], has_expiry: true, is_mandatory: false },
    { name: 'Comprovante de Renda', required_for: ['KYC_PF'], has_expiry: true, is_mandatory: false },
    { name: 'Declaração de PEP', required_for: ['KYC_PF', 'KYC_PJ', 'KYE', 'KYS'], has_expiry: false, is_mandatory: false },
  ];

  for (const dt of docTypes) {
    const existing = await prisma.document_types.findFirst({ where: { name: dt.name, tenant_id: null } });
    if (!existing) {
      await prisma.document_types.create({ data: { ...dt, allowed_extensions: ['pdf', 'jpg', 'png'] } });
    }
  }

  // Lookup tables
  const lookups = [
    { table_name: 'motivo_reprovacao', code: 'DOCS_INVALIDOS', label: 'Documentos inválidos ou ilegíveis' },
    { table_name: 'motivo_reprovacao', code: 'DOCS_INCOMPLETOS', label: 'Documentação incompleta' },
    { table_name: 'motivo_reprovacao', code: 'DADOS_INCONSISTENTES', label: 'Dados cadastrais inconsistentes' },
    { table_name: 'motivo_reprovacao', code: 'LISTA_RESTRITIVA', label: 'Consta em lista restritiva' },
    { table_name: 'motivo_reprovacao', code: 'RISCO_INACEITAVEL', label: 'Nível de risco inaceitável' },
    { table_name: 'motivo_bloqueio', code: 'FRAUDE', label: 'Suspeita de fraude' },
    { table_name: 'motivo_bloqueio', code: 'JUDICIAL', label: 'Determinação judicial' },
    { table_name: 'motivo_bloqueio', code: 'SANCAO', label: 'Sanção internacional' },
    { table_name: 'tipo_fornecedor', code: 'TECNOLOGIA', label: 'Tecnologia' },
    { table_name: 'tipo_fornecedor', code: 'SERVICOS', label: 'Serviços Gerais' },
    { table_name: 'tipo_fornecedor', code: 'CONSULTORIA', label: 'Consultoria' },
    { table_name: 'tipo_fornecedor', code: 'SUPRIMENTOS', label: 'Suprimentos' },
    { table_name: 'tipo_fornecedor', code: 'JURIDICO', label: 'Jurídico' },
    { table_name: 'tipo_fornecedor', code: 'FINANCEIRO', label: 'Financeiro' },
    { table_name: 'categoria_cliente', code: 'CONTA_CORRENTE', label: 'Conta Corrente' },
    { table_name: 'categoria_cliente', code: 'INVESTIMENTO', label: 'Investimento' },
    { table_name: 'categoria_cliente', code: 'CREDITO', label: 'Crédito' },
    { table_name: 'categoria_cliente', code: 'PARCEIRO', label: 'Parceiro Comercial' },
  ];

  for (const lt of lookups) {
    const existing = await prisma.lookup_tables.findFirst({ where: { table_name: lt.table_name, code: lt.code, tenant_id: null } });
    if (!existing) {
      await prisma.lookup_tables.create({ data: lt });
    }
  }

  // Demo KYC records (PF)
  if (analista) {
    const pfRecords = [
      { nome: 'João Carlos da Silva', cpf: '123.456.789-00', email: 'joao.silva@email.com', status: 'APROVADO', risk: 'BAIXO' },
      { nome: 'Maria Fernanda Costa', cpf: '987.654.321-11', email: 'maria.costa@email.com', status: 'EM_ANALISE', risk: 'MEDIO' },
      { nome: 'Roberto Alves Pereira', cpf: '111.222.333-44', email: 'roberto@empresa.com', status: 'PENDENTE_APROVACAO', risk: 'ALTO', pep: true },
      { nome: 'Ana Lucia Mendes', cpf: '555.666.777-88', email: 'ana.mendes@email.com', status: 'RASCUNHO', risk: 'BAIXO' },
      { nome: 'Pedro Santos Oliveira', cpf: '999.888.777-66', email: 'pedro@email.com', status: 'APROVADO', risk: 'BAIXO' },
    ];

    for (const pf of pfRecords) {
      const existing = await prisma.persons_pf.findFirst({ where: { cpf: pf.cpf } });
      if (!existing) {
        const address = await prisma.addresses.create({
          data: { street: 'Rua Demo', number: '100', city: 'São Paulo', state: 'SP', zip_code: '01310-100' },
        });

        const person = await prisma.persons.create({
          data: {
            tenant_id: TENANT_ID, type: 'PF', module: 'KYC', status: pf.status, risk_level: pf.risk,
            created_by: analista.id, assigned_to: analista.id,
            ...(pf.status === 'APROVADO' ? { approved_by: analista.id, approved_at: new Date(), last_review_at: new Date() } : {}),
          },
        });

        await prisma.persons_pf.create({
          data: {
            person_id: person.id, nome_completo: pf.nome, cpf: pf.cpf, email: pf.email,
            data_nascimento: new Date('1985-03-15'), is_pep: pf.pep ?? false, address_id: address.id,
          },
        });
      }
    }

    // Demo PJ records
    const pjRecords = [
      { razao: 'TechSolução Ltda.', cnpj: '12.345.678/0001-90', status: 'APROVADO', risk: 'BAIXO' },
      { razao: 'Global Supplies Corp.', cnpj: '55.666.777/0001-88', status: 'EM_ANALISE', risk: 'MEDIO' },
      { razao: 'Consultoria XYZ Eireli', cnpj: '11.222.333/0001-44', status: 'RASCUNHO', risk: 'BAIXO' },
    ];

    for (const pj of pjRecords) {
      const existing = await prisma.persons_pj.findFirst({ where: { cnpj: pj.cnpj } });
      if (!existing) {
        const address = await prisma.addresses.create({
          data: { street: 'Av. Paulista', number: '1000', city: 'São Paulo', state: 'SP', zip_code: '01310-100' },
        });

        const person = await prisma.persons.create({
          data: {
            tenant_id: TENANT_ID, type: 'PJ', module: 'KYC', status: pj.status, risk_level: pj.risk,
            created_by: analista.id,
            ...(pj.status === 'APROVADO' ? { approved_by: analista.id, approved_at: new Date() } : {}),
          },
        });

        await prisma.persons_pj.create({
          data: { person_id: person.id, razao_social: pj.razao, cnpj: pj.cnpj, address_id: address.id, is_pep: false },
        });
      }
    }

    // Demo employees
    const empRecords = [
      { nome: 'Ana Paula Rodrigues', cpf: '444.555.666-77', reg: 'EMP-001', pos: 'Analista de Compliance', dept: 'Jurídico', status: 'APROVADO' },
      { nome: 'Carlos Eduardo Lima', cpf: '333.444.555-66', reg: 'EMP-002', pos: 'Gerente de TI', dept: 'Tecnologia', status: 'APROVADO' },
      { nome: 'Fernanda Oliveira', cpf: '222.333.444-55', reg: 'EMP-003', pos: 'Auditora Interna', dept: 'Auditoria', status: 'EM_ANALISE', pep: true },
    ];

    for (const emp of empRecords) {
      const existing = await prisma.employees.findFirst({ where: { registration_id: emp.reg, tenant_id: TENANT_ID } });
      if (!existing) {
        await prisma.employees.create({
          data: {
            tenant_id: TENANT_ID, nome: emp.nome, cpf: emp.cpf, registration_id: emp.reg,
            position: emp.pos, department: emp.dept, hire_date: new Date('2022-03-01'),
            employment_type: 'CLT', status: emp.status, risk_level: 'BAIXO', is_pep: emp.pep ?? false,
            created_by: analista.id,
          },
        });
      }
    }

    // Demo suppliers
    const supRecords = [
      { razao: 'TechSolução Ltda.', cnpj: '12.345.678/0001-90', type: 'Tecnologia', crit: 'ALTO', status: 'APROVADO' },
      { razao: 'Serviços Unidos S.A.', cnpj: '98.765.432/0001-10', type: 'Serviços Gerais', crit: 'MEDIO', status: 'EM_ANALISE' },
      { razao: 'Consultoria Jurídica Ltda.', cnpj: '77.888.999/0001-22', type: 'Consultoria', crit: 'CRITICO', status: 'RASCUNHO' },
      { razao: 'Material Office Ltda.', cnpj: '66.777.888/0001-33', type: 'Suprimentos', crit: 'BAIXO', status: 'APROVADO' },
    ];

    for (const sup of supRecords) {
      const existing = await prisma.suppliers.findFirst({ where: { cnpj: sup.cnpj, tenant_id: TENANT_ID } });
      if (!existing) {
        await prisma.suppliers.create({
          data: {
            tenant_id: TENANT_ID, razao_social: sup.razao, cnpj: sup.cnpj,
            supplier_type: sup.type, criticality: sup.crit, status: sup.status,
            created_by: analista.id,
            ...(sup.status === 'APROVADO' ? { homologated_by: analista.id, homologated_at: new Date() } : {}),
          },
        });
      }
    }

    // Retention policies
    const retentions = [
      { entity_type: 'person', data_category: 'Dados cadastrais', retention_days: 1825, legal_basis: 'Art. 16, LGPD', disposal_method: 'ANONIMIZACAO' },
      { entity_type: 'employee', data_category: 'Dados trabalhistas', retention_days: 7300, legal_basis: 'CLT, Art. 11', disposal_method: 'ELIMINACAO' },
      { entity_type: 'supplier', data_category: 'Dados societários', retention_days: 3650, legal_basis: 'Código Civil', disposal_method: 'ARQUIVAMENTO' },
      { entity_type: 'audit_log', data_category: 'Logs de auditoria', retention_days: 1825, legal_basis: 'ISO 27001', disposal_method: 'ELIMINACAO' },
    ];

    for (const ret of retentions) {
      const existing = await prisma.retention_policies.findFirst({ where: { entity_type: ret.entity_type, data_category: ret.data_category } });
      if (!existing) {
        await prisma.retention_policies.create({ data: { ...ret, is_active: true } });
      }
    }
  }

  console.log('✅ Seed complete!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
