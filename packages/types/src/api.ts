export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages?: number;
}

export interface FilterParams {
  q?: string;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface KycFilters extends FilterParams {
  type?: 'PF' | 'PJ';
  status?: string[];
  risk_level?: string[];
  assigned_to?: string;
  created_from?: string;
  created_to?: string;
  tags?: string[];
}

export interface KyeFilters extends FilterParams {
  status?: string[];
  department?: string;
  employment_type?: string;
}

export interface KysFilters extends FilterParams {
  status?: string[];
  criticality?: string;
  expiring_docs_days?: number;
}

export interface AuditFilters extends FilterParams {
  actor_id?: string;
  action?: string;
  module?: string;
  entity_id?: string;
  date_from?: string;
  date_to?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  purpose?: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  mfa_required: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    roles: string[];
    tenant_id: string;
  };
}

export interface DashboardStats {
  kyc_total: number;
  kyc_pending_approval: number;
  kye_total: number;
  kye_validated: number;
  kys_total: number;
  kys_homologated: number;
  docs_expiring_30d: number;
  reviews_overdue: number;
  lgpd_requests_open: number;
  pending_approvals: number;
  by_risk?: Record<string, number>;
  by_status?: Record<string, number>;
}
