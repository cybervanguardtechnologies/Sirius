'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';

interface AuditEntry {
  id: string;
  actor_email: string;
  action: string;
  module: string;
  entity_type: string;
  entity_id: string;
  ip_address: string;
  details: Record<string, any> | null;
  created_at: string;
}

const ACTION_COLORS: Record<string, string> = {
  CREATE: 'bg-green-50 text-green-700',
  UPDATE: 'bg-blue-50 text-blue-700',
  DELETE: 'bg-red-50 text-red-700',
  LOGIN: 'bg-purple-50 text-purple-700',
  LOGOUT: 'bg-gray-100 text-gray-600',
  APPROVE: 'bg-green-50 text-green-700',
  REJECT: 'bg-red-50 text-red-700',
  EXPORT: 'bg-yellow-50 text-yellow-700',
  IMPORT: 'bg-yellow-50 text-yellow-700',
  VIEW: 'bg-gray-50 text-gray-600',
};

export default function AuditPage() {
  const [data, setData] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const limit = 50;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set('q', search);
      if (moduleFilter) params.set('module', moduleFilter);
      if (actionFilter) params.set('action', actionFilter);
      if (dateFrom) params.set('date_from', dateFrom);
      if (dateTo) params.set('date_to', dateTo);
      const result = await api.get<{ data: AuditEntry[]; total: number }>(`/audit?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, search, moduleFilter, actionFilter, dateFrom, dateTo, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('desc'); }
  };

  const columns = [
    { key: 'created_at', label: 'Data/Hora', sortable: true, render: (r: AuditEntry) => (
      <span className="text-xs whitespace-nowrap">{new Date(r.created_at).toLocaleString('pt-BR')}</span>
    )},
    { key: 'actor_email', label: 'Usuário', sortable: true, render: (r: AuditEntry) => (
      <span className="font-medium text-primary-900 text-xs">{r.actor_email}</span>
    )},
    { key: 'action', label: 'Ação', sortable: true, render: (r: AuditEntry) => {
      const cls = ACTION_COLORS[r.action] ?? 'bg-gray-100 text-gray-600';
      return <span className={`badge ${cls}`}>{r.action}</span>;
    }},
    { key: 'module', label: 'Módulo', sortable: true, render: (r: AuditEntry) => (
      <span className="badge bg-gray-100 text-gray-700">{r.module}</span>
    )},
    { key: 'entity_type', label: 'Entidade', render: (r: AuditEntry) => (
      <span className="text-xs">
        {r.entity_type}
        {r.entity_id && <span className="text-gray-400 ml-1">#{r.entity_id.slice(0, 8)}</span>}
      </span>
    )},
    { key: 'ip_address', label: 'IP', render: (r: AuditEntry) => (
      <span className="font-mono text-xs text-gray-500">{r.ip_address ?? '—'}</span>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">Auditoria</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} registros`}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary">↑ Exportar CSV</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3 flex-wrap">
          <input
            className="input max-w-xs"
            placeholder="Buscar por e-mail, ação..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <select className="input w-auto" value={moduleFilter} onChange={(e) => { setModuleFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os módulos</option>
            <option value="KYC">KYC</option>
            <option value="KYE">KYE</option>
            <option value="KYS">KYS</option>
            <option value="AUTH">Autenticação</option>
            <option value="USERS">Usuários</option>
            <option value="DOCUMENTS">Documentos</option>
            <option value="LGPD">LGPD</option>
            <option value="SETTINGS">Configurações</option>
          </select>
          <select className="input w-auto" value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}>
            <option value="">Todas as ações</option>
            <option value="CREATE">Criar</option>
            <option value="UPDATE">Atualizar</option>
            <option value="DELETE">Excluir</option>
            <option value="APPROVE">Aprovar</option>
            <option value="REJECT">Rejeitar</option>
            <option value="LOGIN">Login</option>
            <option value="LOGOUT">Logout</option>
            <option value="EXPORT">Exportar</option>
            <option value="IMPORT">Importar</option>
          </select>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 font-semibold">De:</label>
            <input type="date" className="input w-auto" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 font-semibold">Até:</label>
            <input type="date" className="input w-auto" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => { setPage(1); load(); }}>Filtrar</button>
        </div>

        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  );
}
