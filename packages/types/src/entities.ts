import type { EntityType, RiskLevel, RecordStatus, Criticality, RequestType, RequestStatus, ImportStatus, ImportFormat } from './enums';

export interface Address {
  id: string;
  street: string;
  number?: string;
  complement?: string;
  district?: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
}

export interface PersonPf {
  person_id: string;
  nome_completo: string;
  cpf: string;
  rg?: string;
  rg_expedidor?: string;
  data_nascimento: string;
  nacionalidade: string;
  email?: string;
  telefone?: string;
  profissao?: string;
  renda_estimada?: number;
  origem_recursos?: string;
  is_pep: boolean;
  pep_descricao?: string;
  address?: Address;
}

export interface PersonPj {
  person_id: string;
  razao_social: string;
  nome_fantasia?: string;
  cnpj: string;
  inscricao_estadual?: string;
  inscricao_municipal?: string;
  natureza_juridica?: string;
  cnae_principal?: string;
  data_abertura?: string;
  email?: string;
  telefone?: string;
  faturamento_estimado?: number;
  origem_recursos?: string;
  is_pep: boolean;
  representantes?: Record<string, any>[];
  address?: Address;
}

export interface Customer {
  id: string;
  tenant_id: string;
  type: EntityType;
  status: RecordStatus;
  risk_level: RiskLevel;
  risk_score?: number;
  version: number;
  tags?: string[];
  notes?: string;
  assigned_to?: { id: string; name: string };
  approved_by?: { id: string; name: string };
  approved_at?: string;
  last_review_at?: string;
  next_review_at?: string;
  created_at: string;
  updated_at: string;
  persons_pf?: PersonPf;
  persons_pj?: PersonPj;
}

export interface Employee {
  id: string;
  tenant_id: string;
  nome: string;
  cpf: string;
  registration_id: string;
  position: string;
  department?: string;
  hire_date: string;
  employment_type: string;
  email?: string;
  phone?: string;
  conflict_of_interest: boolean;
  is_pep: boolean;
  status: RecordStatus;
  risk_level: RiskLevel;
  version: number;
  tags?: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  tenant_id: string;
  razao_social: string;
  cnpj: string;
  supplier_type?: string;
  category?: string;
  criticality: Criticality;
  main_contact?: string;
  email?: string;
  phone?: string;
  is_pep: boolean;
  risk_score?: number;
  status: RecordStatus;
  version: number;
  tags?: string[];
  notes?: string;
  doc_expiry_at?: string;
  created_at: string;
  updated_at: string;
}

export interface DataSubjectRequest {
  id: string;
  subject_name: string;
  subject_doc: string;
  subject_email?: string;
  request_type: RequestType;
  channel: string;
  description?: string;
  status: RequestStatus;
  received_at: string;
  deadline_at?: string;
  resolved_at?: string;
  resolution?: string;
}

export interface ImportBatch {
  id: string;
  name: string;
  entity_type: string;
  format: ImportFormat;
  status: ImportStatus;
  total_rows: number;
  success_rows: number;
  error_rows: number;
  imported_by: string;
  started_at?: string;
  finished_at?: string;
}

export interface AuditLog {
  id: string;
  actor_email?: string;
  actor_role?: string;
  action: string;
  module: string;
  entity_id?: string;
  entity_type?: string;
  entity_ref?: string;
  ip_address?: string;
  purpose?: string;
  result: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  mfa_enabled: boolean;
  roles: string[];
  last_login_at?: string;
  created_at: string;
}
