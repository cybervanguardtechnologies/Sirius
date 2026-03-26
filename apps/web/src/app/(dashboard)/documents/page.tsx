'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';

interface Document {
  id: string;
  entity_type: string;
  entity_id: string;
  entity_name: string;
  doc_type: string;
  file_name: string;
  status: string;
  expires_at: string | null;
  uploaded_by: string;
  created_at: string;
}

const DOC_STATUS_MAP: Record<string, { label: string; className: string }> = {
  PENDENTE: { label: 'Pendente', className: 'bg-yellow-50 text-yellow-700' },
  VALIDO: { label: 'Válido', className: 'bg-green-50 text-green-700' },
  EXPIRADO: { label: 'Expirado', className: 'bg-red-50 text-red-700' },
  REJEITADO: { label: 'Rejeitado', className: 'bg-red-50 text-red-700' },
  SUBSTITUIDO: { label: 'Substituído', className: 'bg-gray-100 text-gray-600' },
};

const DOC_TYPE_MAP: Record<string, string> = {
  RG: 'RG',
  CPF: 'CPF',
  CNH: 'CNH',
  CNPJ_CARD: 'Cartão CNPJ',
  CONTRATO_SOCIAL: 'Contrato Social',
  PROCURACAO: 'Procuração',
  COMPROVANTE_ENDERECO: 'Comp. Endereço',
  CERTIDAO_NEGATIVA: 'Certidão Negativa',
  BALANCO: 'Balanço Patrimonial',
  ALVARA: 'Alvará',
  CTPS: 'CTPS',
  CERT_ANTECEDENTES: 'Cert. Antecedentes',
  DIPLOMA: 'Diploma',
  ATESTADO_MEDICO: 'Atestado Médico',
  OUTRO: 'Outro',
};

export default function DocumentsPage() {
  const router = useRouter();
  const [data, setData] = useState<Document[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (search) params.set('q', search);
      if (entityTypeFilter) params.set('entity_type', entityTypeFilter);
      if (statusFilter) params.set('status', statusFilter);
      if (docTypeFilter) params.set('doc_type', docTypeFilter);
      const result = await api.get<{ data: Document[]; total: number }>(`/documents?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, search, entityTypeFilter, statusFilter, docTypeFilter, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('desc'); }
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
    { key: 'entity_name', label: 'Entidade', sortable: true, render: (r: Document) => (
      <div>
        <span className="font-medium text-primary-900 text-sm">{r.entity_name ?? '—'}</span>
        <span className="badge bg-gray-100 text-gray-600 ml-2">{r.entity_type}</span>
      </div>
    )},
    { key: 'doc_type', label: 'Tipo', sortable: true, render: (r: Document) => (
      <span className="text-xs font-medium">{DOC_TYPE_MAP[r.doc_type] ?? r.doc_type}</span>
    )},
    { key: 'file_name', label: 'Arquivo', render: (r: Document) => (
      <span className="text-xs text-gray-600 truncate max-w-[200px] inline-block">{r.file_name}</span>
    )},
    { key: 'status', label: 'Status', sortable: true, render: (r: Document) => {
      const cfg = DOC_STATUS_MAP[r.status] ?? { label: r.status, className: 'bg-gray-100 text-gray-600' };
      return <span className={`badge ${cfg.className}`}>{cfg.label}</span>;
    }},
    { key: 'expires_at', label: 'Validade', sortable: true, render: (r: Document) => {
      if (!r.expires_at) return <span className="text-gray-300 text-xs">Sem validade</span>;
      const dateStr = new Date(r.expires_at).toLocaleDateString('pt-BR');
      if (isExpired(r.expires_at)) return <span className="text-red-600 font-semibold text-xs">{dateStr} (Vencido)</span>;
      if (isExpiringSoon(r.expires_at)) return <span className="text-yellow-700 font-semibold text-xs">{dateStr}</span>;
      return <span className="text-xs">{dateStr}</span>;
    }},
    { key: 'uploaded_by', label: 'Enviado por', render: (r: Document) => <span className="text-xs">{r.uploaded_by ?? '—'}</span> },
    { key: 'created_at', label: 'Upload', sortable: true, render: (r: Document) => (
      <span className="text-xs">{new Date(r.created_at).toLocaleDateString('pt-BR')}</span>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">Documentos</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} documentos`}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary">↑ Exportar</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3 flex-wrap">
          <input
            className="input max-w-md"
            placeholder="Buscar por nome da entidade, arquivo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
          <select className="input w-auto" value={entityTypeFilter} onChange={(e) => { setEntityTypeFilter(e.target.value); setPage(1); }}>
            <option value="">Todas as entidades</option>
            <option value="KYC">KYC — Clientes</option>
            <option value="KYE">KYE — Colaboradores</option>
            <option value="KYS">KYS — Fornecedores</option>
          </select>
          <select className="input w-auto" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os status</option>
            <option value="PENDENTE">Pendente</option>
            <option value="VALIDO">Válido</option>
            <option value="EXPIRADO">Expirado</option>
            <option value="REJEITADO">Rejeitado</option>
            <option value="SUBSTITUIDO">Substituído</option>
          </select>
          <select className="input w-auto" value={docTypeFilter} onChange={(e) => { setDocTypeFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os tipos</option>
            {Object.entries(DOC_TYPE_MAP).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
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
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>
    </div>
  );
}
