'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';
import StatusBadge from '@/components/shared/StatusBadge';

interface Supplier {
  id: string;
  razao_social: string;
  cnpj: string;
  supplier_type: string;
  criticality: string;
  status: string;
  doc_expiry_at: string | null;
  created_at: string;
}

const CRITICALITY_MAP: Record<string, { label: string; className: string }> = {
  BAIXA: { label: 'Baixa', className: 'text-green-700' },
  MEDIA: { label: 'Média', className: 'text-yellow-700' },
  ALTA: { label: 'Alta', className: 'text-red-600' },
  CRITICA: { label: 'Crítica', className: 'text-red-900 font-bold' },
};

export default function KysPage() {
  const router = useRouter();
  const [data, setData] = useState<Supplier[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [criticalityFilter, setCriticalityFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set('q', search);
      if (typeFilter) params.set('supplier_type', typeFilter);
      if (criticalityFilter) params.set('criticality', criticalityFilter);
      const result = await api.get<{ data: Supplier[]; total: number }>(`/kys/suppliers?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, search, typeFilter, criticalityFilter, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('asc'); }
  };

  const isExpiringSoon = (date: string | null) => {
    if (!date) return false;
    const diff = new Date(date).getTime() - Date.now();
    return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
  };

  const isExpired = (date: string | null) => {
    if (!date) return false;
    return new Date(date).getTime() < Date.now();
  };

  const columns = [
    { key: 'razao_social', label: 'Razão Social', sortable: true, render: (r: Supplier) => <span className="font-medium text-primary-900">{r.razao_social ?? '—'}</span> },
    { key: 'cnpj', label: 'CNPJ', render: (r: Supplier) => <span className="font-mono text-xs">{r.cnpj ?? '—'}</span> },
    { key: 'supplier_type', label: 'Tipo', sortable: true, render: (r: Supplier) => <span className="badge bg-gray-100 text-gray-700">{r.supplier_type ?? '—'}</span> },
    { key: 'criticality', label: 'Criticidade', sortable: true, render: (r: Supplier) => {
      const cfg = CRITICALITY_MAP[r.criticality] ?? { label: r.criticality, className: 'text-gray-600' };
      return <span className={`text-xs font-semibold ${cfg.className}`}>{cfg.label}</span>;
    }},
    { key: 'status', label: 'Status', sortable: true, render: (r: Supplier) => <StatusBadge status={r.status} /> },
    { key: 'doc_expiry_at', label: 'Venc. Docs', sortable: true, render: (r: Supplier) => {
      if (!r.doc_expiry_at) return <span className="text-gray-300">—</span>;
      const dateStr = new Date(r.doc_expiry_at).toLocaleDateString('pt-BR');
      if (isExpired(r.doc_expiry_at)) return <span className="text-red-600 font-semibold text-xs">{dateStr} (Vencido)</span>;
      if (isExpiringSoon(r.doc_expiry_at)) return <span className="text-yellow-700 font-semibold text-xs">{dateStr}</span>;
      return <span className="text-xs">{dateStr}</span>;
    }},
    { key: 'created_at', label: 'Cadastro', sortable: true, render: (r: Supplier) => new Date(r.created_at).toLocaleDateString('pt-BR') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">KYS — Fornecedores</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} registros`}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary">↓ Importar</button>
          <button className="btn btn-secondary">↑ Exportar</button>
          <button className="btn btn-primary" onClick={() => router.push('/kys/new')}>+ Novo Fornecedor</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3 flex-wrap">
          <input
            className="input max-w-md"
            placeholder="Buscar por razão social, CNPJ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <select className="input w-auto" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os tipos</option>
            <option value="PRODUTOS">Produtos</option>
            <option value="SERVICOS">Serviços</option>
            <option value="TECNOLOGIA">Tecnologia</option>
            <option value="CONSULTORIA">Consultoria</option>
            <option value="LOGISTICA">Logística</option>
            <option value="OUTROS">Outros</option>
          </select>
          <select className="input w-auto" value={criticalityFilter} onChange={(e) => { setCriticalityFilter(e.target.value); setPage(1); }}>
            <option value="">Todas as criticidades</option>
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Média</option>
            <option value="ALTA">Alta</option>
            <option value="CRITICA">Crítica</option>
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
          onRowClick={(r) => router.push(`/kys/${r.id}`)}
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  );
}
