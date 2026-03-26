'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

interface ReportConfig {
  key: string;
  title: string;
  description: string;
  category: string;
  formats: string[];
}

const REPORTS: ReportConfig[] = [
  { key: 'kyc_summary', title: 'Resumo KYC', description: 'Visão geral de todos os cadastros de clientes, incluindo status e nível de risco.', category: 'KYC', formats: ['PDF', 'CSV', 'XLSX'] },
  { key: 'kyc_pending', title: 'KYC Pendentes', description: 'Cadastros KYC aguardando análise ou aprovação.', category: 'KYC', formats: ['PDF', 'CSV'] },
  { key: 'kyc_risk', title: 'Análise de Risco KYC', description: 'Distribuição de clientes por nível de risco e indicadores PEP.', category: 'KYC', formats: ['PDF', 'XLSX'] },
  { key: 'kye_summary', title: 'Resumo KYE', description: 'Visão geral de colaboradores cadastrados, por departamento e status.', category: 'KYE', formats: ['PDF', 'CSV', 'XLSX'] },
  { key: 'kye_expiring', title: 'KYE Revisões Vencendo', description: 'Colaboradores com revisão periódica próxima do vencimento.', category: 'KYE', formats: ['PDF', 'CSV'] },
  { key: 'kys_summary', title: 'Resumo KYS', description: 'Visão geral de fornecedores homologados e pendentes.', category: 'KYS', formats: ['PDF', 'CSV', 'XLSX'] },
  { key: 'kys_docs_expiring', title: 'KYS Docs Vencendo', description: 'Fornecedores com documentação próxima do vencimento.', category: 'KYS', formats: ['PDF', 'CSV'] },
  { key: 'docs_expiry', title: 'Vencimento de Documentos', description: 'Todos os documentos com vencimento nos próximos 30, 60 e 90 dias.', category: 'Documentos', formats: ['PDF', 'CSV'] },
  { key: 'lgpd_requests', title: 'Solicitações LGPD', description: 'Relatório de todas as solicitações de titulares recebidas e seus status.', category: 'LGPD', formats: ['PDF', 'CSV'] },
  { key: 'audit_log', title: 'Log de Auditoria', description: 'Exportação completa do log de auditoria para o período selecionado.', category: 'Auditoria', formats: ['CSV', 'XLSX'] },
  { key: 'compliance_overview', title: 'Panorama de Compliance', description: 'Visão consolidada de todos os indicadores de compliance da plataforma.', category: 'Geral', formats: ['PDF'] },
];

const CATEGORIES = ['Todos', 'KYC', 'KYE', 'KYS', 'Documentos', 'LGPD', 'Auditoria', 'Geral'];

export default function ReportsPage() {
  const [category, setCategory] = useState('Todos');
  const [generating, setGenerating] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = category === 'Todos' ? REPORTS : REPORTS.filter((r) => r.category === category);

  const handleGenerate = async (report: ReportConfig, format: string) => {
    setGenerating(`${report.key}-${format}`);
    try {
      const params = new URLSearchParams({ format: format.toLowerCase() });
      if (dateFrom) params.set('date_from', dateFrom);
      if (dateTo) params.set('date_to', dateTo);
      const result = await api.post<{ download_url: string }>(`/reports/${report.key}/generate?${params}`);
      if (result.download_url) {
        window.open(result.download_url, '_blank');
      }
    } catch (err: any) {
      alert(err.message || 'Erro ao gerar relatório');
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">Relatórios</h1>
          <p className="text-sm text-gray-500 mt-1">Gere e exporte relatórios de compliance</p>
        </div>
      </div>

      <div className="card p-4 mb-6">
        <div className="flex gap-3 flex-wrap items-center">
          <div className="flex gap-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`btn text-xs !py-1.5 !px-3 ${cat === category ? 'btn-primary' : 'btn-secondary'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <label className="text-xs text-gray-500 font-semibold">Período:</label>
            <input type="date" className="input w-auto" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            <span className="text-gray-400">—</span>
            <input type="date" className="input w-auto" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((report) => (
          <div key={report.key} className="card p-5 flex flex-col">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-sm font-bold text-gray-900">{report.title}</h3>
              <span className="badge bg-gray-100 text-gray-600">{report.category}</span>
            </div>
            <p className="text-xs text-gray-500 flex-1 mb-4">{report.description}</p>
            <div className="flex gap-2">
              {report.formats.map((format) => (
                <button
                  key={format}
                  onClick={() => handleGenerate(report, format)}
                  disabled={generating === `${report.key}-${format}`}
                  className="btn btn-secondary text-xs !py-1.5 !px-3"
                >
                  {generating === `${report.key}-${format}` ? 'Gerando...' : `↓ ${format}`}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
