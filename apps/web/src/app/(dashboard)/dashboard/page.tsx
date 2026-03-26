'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface DashboardStats {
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
}

const STAT_CARDS = [
  { key: 'kyc_total', label: 'Clientes KYC', color: 'text-primary-900', bg: 'bg-primary-50' },
  { key: 'kyc_pending_approval', label: 'Pendentes Aprovação', color: 'text-warning-700', bg: 'bg-warning-50' },
  { key: 'kye_total', label: 'Colaboradores KYE', color: 'text-primary-900', bg: 'bg-primary-50' },
  { key: 'kys_total', label: 'Fornecedores KYS', color: 'text-primary-900', bg: 'bg-primary-50' },
  { key: 'docs_expiring_30d', label: 'Docs Vencendo 30d', color: 'text-warning-700', bg: 'bg-warning-50' },
  { key: 'reviews_overdue', label: 'Revisões Vencidas', color: 'text-danger-700', bg: 'bg-danger-50' },
  { key: 'lgpd_requests_open', label: 'LGPD Abertas', color: 'text-danger-700', bg: 'bg-danger-50' },
  { key: 'pending_approvals', label: 'Aprovações Pendentes', color: 'text-warning-700', bg: 'bg-warning-50' },
];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<DashboardStats>('/dashboard')
      .then(setStats)
      .catch(() => setStats({ kyc_total: 0, kyc_pending_approval: 0, kye_total: 0, kye_validated: 0, kys_total: 0, kys_homologated: 0, docs_expiring_30d: 0, reviews_overdue: 0, lgpd_requests_open: 0, pending_approvals: 0 }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className="card p-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{card.label}</p>
            <p className={`text-3xl font-bold mt-2 ${card.color}`}>
              {loading ? (
                <span className="skeleton inline-block w-16 h-9 rounded" />
              ) : (
                (stats as any)?.[card.key]?.toLocaleString('pt-BR') ?? '0'
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Atividade Recente</h2>
          <p className="text-sm text-gray-500">Nenhuma atividade recente.</p>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Alertas</h2>
          <p className="text-sm text-gray-500">Nenhum alerta ativo.</p>
        </div>
      </div>
    </div>
  );
}
