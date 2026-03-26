'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface TenantSettings {
  company_name: string;
  cnpj: string;
  kyc_auto_approve_low_risk: boolean;
  kyc_review_period_days: number;
  kye_review_period_days: number;
  kys_review_period_days: number;
  doc_expiry_alert_days: number;
  lgpd_default_deadline_days: number;
  require_dual_approval: boolean;
  risk_scoring_enabled: boolean;
  pep_screening_enabled: boolean;
  sanctions_screening_enabled: boolean;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<TenantSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get<TenantSettings>('/settings')
      .then(setSettings)
      .catch(() => setSettings({
        company_name: '',
        cnpj: '',
        kyc_auto_approve_low_risk: false,
        kyc_review_period_days: 365,
        kye_review_period_days: 180,
        kys_review_period_days: 365,
        doc_expiry_alert_days: 30,
        lgpd_default_deadline_days: 15,
        require_dual_approval: true,
        risk_scoring_enabled: true,
        pep_screening_enabled: true,
        sanctions_screening_enabled: true,
      }))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    try {
      await api.put('/settings', settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const update = (key: keyof TenantSettings, value: any) => {
    if (settings) setSettings({ ...settings, [key]: value });
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-primary-900 mb-6">Configurações</h1>
        <div className="card p-6">
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-10 rounded w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary-900">Configurações</h1>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm text-green-600 font-medium">Salvo com sucesso!</span>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Dados da Empresa</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Nome da Empresa</label>
              <input className="input" value={settings?.company_name ?? ''} onChange={(e) => update('company_name', e.target.value)} />
            </div>
            <div>
              <label className="label">CNPJ</label>
              <input className="input" value={settings?.cnpj ?? ''} onChange={(e) => update('cnpj', e.target.value)} placeholder="00.000.000/0000-00" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Períodos de Revisão</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">KYC — Revisão (dias)</label>
              <input type="number" className="input" value={settings?.kyc_review_period_days ?? 365} onChange={(e) => update('kyc_review_period_days', Number(e.target.value))} min={1} />
            </div>
            <div>
              <label className="label">KYE — Revisão (dias)</label>
              <input type="number" className="input" value={settings?.kye_review_period_days ?? 180} onChange={(e) => update('kye_review_period_days', Number(e.target.value))} min={1} />
            </div>
            <div>
              <label className="label">KYS — Revisão (dias)</label>
              <input type="number" className="input" value={settings?.kys_review_period_days ?? 365} onChange={(e) => update('kys_review_period_days', Number(e.target.value))} min={1} />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Alertas e Prazos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Alerta Vencimento Docs (dias antes)</label>
              <input type="number" className="input" value={settings?.doc_expiry_alert_days ?? 30} onChange={(e) => update('doc_expiry_alert_days', Number(e.target.value))} min={1} />
            </div>
            <div>
              <label className="label">LGPD — Prazo Padrão (dias)</label>
              <input type="number" className="input" value={settings?.lgpd_default_deadline_days ?? 15} onChange={(e) => update('lgpd_default_deadline_days', Number(e.target.value))} min={1} />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Regras de Negócio</h2>
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-500" checked={settings?.kyc_auto_approve_low_risk ?? false} onChange={(e) => update('kyc_auto_approve_low_risk', e.target.checked)} />
              <div>
                <span className="text-sm font-medium text-gray-900">Auto-aprovar KYC de baixo risco</span>
                <p className="text-xs text-gray-500">Cadastros com risco BAIXO serão aprovados automaticamente após análise</p>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-500" checked={settings?.require_dual_approval ?? true} onChange={(e) => update('require_dual_approval', e.target.checked)} />
              <div>
                <span className="text-sm font-medium text-gray-900">Exigir dupla aprovação</span>
                <p className="text-xs text-gray-500">Cadastros de alto risco exigem aprovação de dois gestores diferentes</p>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-500" checked={settings?.risk_scoring_enabled ?? true} onChange={(e) => update('risk_scoring_enabled', e.target.checked)} />
              <div>
                <span className="text-sm font-medium text-gray-900">Scoring de risco automático</span>
                <p className="text-xs text-gray-500">Calcular automaticamente o nível de risco com base nos dados cadastrais</p>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-500" checked={settings?.pep_screening_enabled ?? true} onChange={(e) => update('pep_screening_enabled', e.target.checked)} />
              <div>
                <span className="text-sm font-medium text-gray-900">Triagem PEP</span>
                <p className="text-xs text-gray-500">Verificar automaticamente se a pessoa é politicamente exposta</p>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-900 focus:ring-primary-500" checked={settings?.sanctions_screening_enabled ?? true} onChange={(e) => update('sanctions_screening_enabled', e.target.checked)} />
              <div>
                <span className="text-sm font-medium text-gray-900">Triagem de sanções</span>
                <p className="text-xs text-gray-500">Verificar automaticamente listas de sanções internacionais (OFAC, UE, ONU)</p>
              </div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
