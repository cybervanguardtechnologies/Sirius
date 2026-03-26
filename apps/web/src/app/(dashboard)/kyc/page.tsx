'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';
import StatusBadge from '@/components/shared/StatusBadge';
import RiskBadge from '@/components/shared/RiskBadge';

interface Customer {
  id: string;
  type: 'PF' | 'PJ';
  status: string;
  risk_level: string;
  created_at: string;
  persons_pf?: { nome_completo: string; cpf: string; email?: string; is_pep: boolean };
  persons_pj?: { razao_social: string; cnpj: string; email?: string; is_pep: boolean };
}

export default function KycPage() {
  const router = useRouter();
  const [data, setData] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set('q', search);
      if (typeFilter) params.set('type', typeFilter);
      const result = await api.get<{ data: Customer[]; total: number }>(`/kyc/customers?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, search, typeFilter, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('asc'); }
  };

  const getName = (c: Customer) => c.type === 'PF' ? c.persons_pf?.nome_completo : c.persons_pj?.razao_social;
  const getDoc = (c: Customer) => c.type === 'PF' ? c.persons_pf?.cpf : c.persons_pj?.cnpj;

  const columns = [
    { key: 'name', label: 'Nome / Razão Social', sortable: true, render: (r: Customer) => <span className="font-medium text-primary-900">{getName(r) ?? '—'}</span> },
    { key: 'doc', label: 'CPF / CNPJ', render: (r: Customer) => <span className="font-mono text-xs">{getDoc(r) ?? '—'}</span> },
    { key: 'type', label: 'Tipo', render: (r: Customer) => <span className="badge bg-gray-100 text-gray-700">{r.type}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (r: Customer) => <StatusBadge status={r.status} /> },
    { key: 'risk_level', label: 'Risco', sortable: true, render: (r: Customer) => <RiskBadge risk={r.risk_level} /> },
    { key: 'pep', label: 'PEP', render: (r: Customer) => {
      const isPep = r.type === 'PF' ? r.persons_pf?.is_pep : r.persons_pj?.is_pep;
      return isPep ? <span className="badge bg-amber-100 text-amber-800">PEP</span> : <span className="text-gray-300">—</span>;
    }},
    { key: 'created_at', label: 'Criado em', sortable: true, render: (r: Customer) => new Date(r.created_at).toLocaleDateString('pt-BR') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">KYC — Clientes</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} registros`}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary">↓ Importar</button>
          <button className="btn btn-secondary">↑ Exportar</button>
          <button className="btn btn-primary" onClick={() => router.push('/kyc/new')}>+ Novo Cadastro</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3">
          <input
            className="input max-w-md"
            placeholder="Buscar por nome, CPF, CNPJ, e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <select className="input w-auto" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os tipos</option>
            <option value="PF">Pessoa Física</option>
            <option value="PJ">Pessoa Jurídica</option>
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
          onRowClick={(r) => router.push(`/kyc/${r.id}`)}
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  );
}
