'use client';
import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import DataTable from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';

interface ImportJob {
  id: string;
  file_name: string;
  module: string;
  status: string;
  total_rows: number;
  processed_rows: number;
  success_rows: number;
  error_rows: number;
  uploaded_by: string;
  created_at: string;
  completed_at: string | null;
}

const IMPORT_STATUS_MAP: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Pendente', className: 'bg-gray-100 text-gray-600' },
  VALIDATING: { label: 'Validando', className: 'bg-blue-50 text-blue-700' },
  PROCESSING: { label: 'Processando', className: 'bg-yellow-50 text-yellow-700' },
  COMPLETED: { label: 'Concluído', className: 'bg-green-50 text-green-700' },
  COMPLETED_WITH_ERRORS: { label: 'Concl. c/ Erros', className: 'bg-orange-50 text-orange-700' },
  FAILED: { label: 'Falhou', className: 'bg-red-50 text-red-700' },
  CANCELLED: { label: 'Cancelado', className: 'bg-gray-100 text-gray-600' },
};

export default function ImportsPage() {
  const [data, setData] = useState<ImportJob[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadModule, setUploadModule] = useState('KYC');
  const [uploading, setUploading] = useState(false);
  const limit = 25;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), sort_by: sortBy, sort_order: sortOrder });
      if (moduleFilter) params.set('module', moduleFilter);
      const result = await api.get<{ data: ImportJob[]; total: number }>(`/imports?${params}`);
      setData(result.data);
      setTotal(result.total);
    } catch { setData([]); setTotal(0); }
    finally { setLoading(false); }
  }, [page, moduleFilter, sortBy, sortOrder]);

  useEffect(() => { load(); }, [load]);

  const handleSort = (key: string) => {
    if (sortBy === key) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(key); setSortOrder('desc'); }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fileInput = form.querySelector('input[type="file"]') as HTMLInputElement;
    const file = fileInput?.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('module', uploadModule);

      const token = localStorage.getItem('sirius-auth');
      const parsed = token ? JSON.parse(token) : null;
      const authToken = parsed?.state?.token;

      await fetch('/api/imports/upload', {
        method: 'POST',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        body: formData,
      });

      setShowUploadModal(false);
      load();
    } catch (err: any) {
      alert(err.message || 'Erro ao fazer upload');
    } finally {
      setUploading(false);
    }
  };

  const getProgress = (r: ImportJob) => {
    if (r.total_rows === 0) return 0;
    return Math.round((r.processed_rows / r.total_rows) * 100);
  };

  const columns = [
    { key: 'file_name', label: 'Arquivo', render: (r: ImportJob) => (
      <span className="font-medium text-primary-900 text-sm">{r.file_name}</span>
    )},
    { key: 'module', label: 'Módulo', sortable: true, render: (r: ImportJob) => (
      <span className="badge bg-gray-100 text-gray-700">{r.module}</span>
    )},
    { key: 'status', label: 'Status', sortable: true, render: (r: ImportJob) => {
      const cfg = IMPORT_STATUS_MAP[r.status] ?? { label: r.status, className: 'bg-gray-100 text-gray-600' };
      return <span className={`badge ${cfg.className}`}>{cfg.label}</span>;
    }},
    { key: 'progress', label: 'Progresso', render: (r: ImportJob) => {
      const pct = getProgress(r);
      return (
        <div className="flex items-center gap-2">
          <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${r.status === 'FAILED' ? 'bg-red-500' : r.status === 'COMPLETED' ? 'bg-green-500' : 'bg-blue-500'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs text-gray-500">{pct}%</span>
        </div>
      );
    }},
    { key: 'rows', label: 'Linhas', render: (r: ImportJob) => (
      <div className="text-xs">
        <span className="text-green-600">{r.success_rows}</span>
        {r.error_rows > 0 && <span className="text-red-600 ml-1">/ {r.error_rows} erros</span>}
        <span className="text-gray-400 ml-1">de {r.total_rows}</span>
      </div>
    )},
    { key: 'uploaded_by', label: 'Enviado por', render: (r: ImportJob) => <span className="text-xs">{r.uploaded_by}</span> },
    { key: 'created_at', label: 'Data', sortable: true, render: (r: ImportJob) => (
      <span className="text-xs">{new Date(r.created_at).toLocaleString('pt-BR')}</span>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">Importações</h1>
          <p className="text-sm text-gray-500 mt-1">{loading ? '…' : `${total.toLocaleString('pt-BR')} importações`}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={() => {
            const link = document.createElement('a');
            link.href = '/api/imports/template?module=KYC';
            link.download = 'template.xlsx';
            link.click();
          }}>↓ Template</button>
          <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>↑ Nova Importação</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex gap-3">
          <select className="input w-auto" value={moduleFilter} onChange={(e) => { setModuleFilter(e.target.value); setPage(1); }}>
            <option value="">Todos os módulos</option>
            <option value="KYC">KYC</option>
            <option value="KYE">KYE</option>
            <option value="KYS">KYS</option>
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
        />

        <Pagination page={page} totalPages={Math.ceil(total / limit)} total={total} limit={limit} onPageChange={setPage} />
      </div>

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowUploadModal(false)}>
          <div className="card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-primary-900 mb-4">Nova Importação</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="label">Módulo</label>
                <select className="input" value={uploadModule} onChange={(e) => setUploadModule(e.target.value)}>
                  <option value="KYC">KYC — Clientes</option>
                  <option value="KYE">KYE — Colaboradores</option>
                  <option value="KYS">KYS — Fornecedores</option>
                </select>
              </div>
              <div>
                <label className="label">Arquivo (CSV ou XLSX)</label>
                <input type="file" accept=".csv,.xlsx,.xls" className="input" required />
              </div>
              <p className="text-xs text-gray-400">Tamanho máximo: 10MB. Use o template disponível para garantir o formato correto.</p>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>{uploading ? 'Enviando...' : 'Enviar Arquivo'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
