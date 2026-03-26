'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';
import StatusBadge from '@/components/shared/StatusBadge';

interface LgpdRequest {
  id: string;
  subject_name: string;
  subject_doc: string;
  request_type: string;
  status: string;
  received_at: string;
  deadline_at: string;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
}

const REQUEST_TYPE_MAP: Record<string, { label: string; className: string }> = {
  ACCESS: { label: 'Acesso a Dados', className: 'bg-blue-50 text-blue-700' },
  RECTIFICATION: { label: 'Retificação', className: 'bg-yellow-50 text-yellow-700' },
  DELETION: { label: 'Eliminação', className: 'bg-red-50 text-red-700' },
  PORTABILITY: { label: 'Portabilidade', className: 'bg-purple-50 text-purple-700' },
  OPPOSITION: { label: 'Oposição', className: 'bg-orange-50 text-orange-700' },
  REVOCATION: { label: 'Revogação', className: 'bg-gray-100 text-gray-700' },
  INFORMATION: { label: 'Informação', className: 'bg-green-50 text-green-700' },
};

const LGPD_STATUS_MAP: Record<string, { label: string; className: string }> = {
  ABERTO: { label: 'Aberto', className: 'bg-blue-50 text-blue-700' },
  EM_ANDAMENTO: { label: 'Em Andamento', className: 'bg-yellow-50 text-yellow-700' },
  CONCLUIDO: { label: 'Concluído', className: 'bg-green-50 text-green-700' },
  CANCELADO: { label: 'Cancelado', className: 'bg-gray-100 text-gray-600' },
  ATRASADO: { label: 'Atrasado', className: 'bg-red-50 text-red-700' },
};

export default function PrivacyPage() {
  const router = useRouter();
  const [data, setData] = useState<LgpdRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('received_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set('q', search);
      if (typeFilter) params.set('request_type', typeFilter);
      if (statusFilter) params.set('status', statusFilter);
      const result = await api.get<{ data: LgpdRequest[]; total: number }>(`/lgpd/requests?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, search, typeFilter, statusFilter, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('desc'); }
  };

  const isOverdue = (deadline: string, status: string) => {
    if (status === 'CONCLUIDO' || status === 'CANCELADO') return false;
    return new Date(deadline).getTime() < Date.now();
  };

  const columns = [
    { key: 'subject_name', label: 'Titular', sortable: true, render: (r: LgpdRequest) => (
      <span className="font-medium text-primary-900">{r.subject_name ?? '—'}</span>
    )},
    { key: 'subject_doc', label: 'CPF/CNPJ', render: (r: LgpdRequest) => (
      <span className="font-mono text-xs">{r.subject_doc ?? '—'}</span>
    )},
    { key: 'request_type', label: 'Tipo', sortable: true, render: (r: LgpdRequest) => {
      const cfg = REQUEST_TYPE_MAP[r.request_type] ?? { label: r.request_type, className: 'bg-gray-100 text-gray-600' };
      return <span className={`badge ${cfg.className}`}>{cfg.label}</span>;
    }},
    { key: 'status', label: 'Status', sortable: true, render: (r: LgpdRequest) => {
      const effectiveStatus = isOverdue(r.deadline_at, r.status) ? 'ATRASADO' : r.status;
      const cfg = LGPD_STATUS_MAP[effectiveStatus] ?? { label: effectiveStatus, className: 'bg-gray-100 text-gray-600' };
      return <span className={`badge ${cfg.className}`}>{cfg.label}</span>;
    }},
    { key: 'received_at', label: 'Recebido', sortable: true, render: (r: LgpdRequest) => (
      <span className="text-xs">{new Date(r.received_at).toLocaleDateString('pt-BR')}</span>
    )},
    { key: 'deadline_at', label: 'Prazo', sortable: true, render: (r: LgpdRequest) => {
      const overdue = isOverdue(r.deadline_at, r.status);
      return (
        <span className={`text-xs font-semibold ${overdue ? 'text-red-600' : 'text-gray-700'}`}>
          {new Date(r.deadline_at).toLocaleDateString('pt-BR')}
          {overdue && ' (Vencido)'}
        </span>
      );
    }},
    { key: 'completed_at', label: 'Conclusão', render: (r: LgpdRequest) => (
      r.completed_at
        ? <span className="text-xs text-green-700">{new Date(r.completed_at).toLocaleDateString('pt-BR')}</span>
        : <span className="text-gray-300">—</span>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">LGPD — Direitos dos Titulares</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} solicitações`}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary">↑ Exportar</button>
          <button className="btn btn-primary" onClick={() => router.push('/privacy/new')}>+ Nova Solicitação</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3 flex-wrap">
          <input
            className="input max-w-md"
            placeholder="Buscar por nome, CPF/CNPJ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <select className="input w-auto" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os tipos</option>
            <option value="ACCESS">Acesso a Dados</option>
            <option value="RECTIFICATION">Retificação</option>
            <option value="DELETION">Eliminação</option>
            <option value="PORTABILITY">Portabilidade</option>
            <option value="OPPOSITION">Oposição</option>
            <option value="REVOCATION">Revogação</option>
            <option value="INFORMATION">Informação</option>
          </select>
          <select className="input w-auto" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os status</option>
            <option value="ABERTO">Aberto</option>
            <option value="EM_ANDAMENTO">Em Andamento</option>
            <option value="CONCLUIDO">Concluído</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
          <button className="btn btn-primary" onClick={() => { setPage(1); load(); }}>Filtrar</button>
        </div>

        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          onRowClick={(r) => router.push(`/privacy/${r.id}`)}
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  );
}
