'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';
import StatusBadge from '@/components/shared/StatusBadge';
import RiskBadge from '@/components/shared/RiskBadge';

interface Employee {
  id: string;
  nome: string;
  cpf: string;
  registration_id: string;
  position: string;
  department: string;
  status: string;
  risk_level: string;
  hire_date: string;
  created_at: string;
}

export default function KyePage() {
  const router = useRouter();
  const [data, setData] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set('q', search);
      if (departmentFilter) params.set('department', departmentFilter);
      if (statusFilter) params.set('status', statusFilter);
      const result = await api.get<{ data: Employee[]; total: number }>(`/kye/employees?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, search, departmentFilter, statusFilter, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('asc'); }
  };

  const columns = [
    { key: 'nome', label: 'Nome', sortable: true, render: (r: Employee) => <span className="font-medium text-primary-900">{r.nome ?? '—'}</span> },
    { key: 'cpf', label: 'CPF', render: (r: Employee) => <span className="font-mono text-xs">{r.cpf ?? '—'}</span> },
    { key: 'registration_id', label: 'Matrícula', render: (r: Employee) => <span className="text-xs">{r.registration_id ?? '—'}</span> },
    { key: 'position', label: 'Cargo', render: (r: Employee) => r.position ?? '—' },
    { key: 'department', label: 'Departamento', sortable: true, render: (r: Employee) => r.department ?? '—' },
    { key: 'status', label: 'Status', sortable: true, render: (r: Employee) => <StatusBadge status={r.status} /> },
    { key: 'risk_level', label: 'Risco', sortable: true, render: (r: Employee) => <RiskBadge risk={r.risk_level} /> },
    { key: 'hire_date', label: 'Admissão', sortable: true, render: (r: Employee) => r.hire_date ? new Date(r.hire_date).toLocaleDateString('pt-BR') : '—' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">KYE — Colaboradores</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} registros`}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary">↓ Importar</button>
          <button className="btn btn-secondary">↑ Exportar</button>
          <button className="btn btn-primary" onClick={() => router.push('/kye/new')}>+ Novo Colaborador</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3 flex-wrap">
          <input
            className="input max-w-md"
            placeholder="Buscar por nome, CPF, matrícula..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <input
            className="input w-auto max-w-[200px]"
            placeholder="Departamento"
            value={departmentFilter}
            onChange={(e) => { setDepartmentFilter(e.target.value); }}
          />
          <select className="input w-auto" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os status</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="EM_ANALISE">Em Análise</option>
            <option value="APROVADO">Aprovado</option>
            <option value="REPROVADO">Reprovado</option>
            <option value="BLOQUEADO">Bloqueado</option>
            <option value="INATIVO">Inativo</option>
          </select>
          <button className="btn btn-primary" onClick={() => { setPage(1); load(); }}>Buscar</button>
        </div>

        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          onRowClick={(r) => router.push(`/kye/${r.id}`)}
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  );
}
