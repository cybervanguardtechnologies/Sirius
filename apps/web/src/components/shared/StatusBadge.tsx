const STATUS_MAP: Record<string, { label: string; className: string }> = {
  RASCUNHO: { label: 'Rascunho', className: 'bg-gray-100 text-gray-600' },
  EM_ANALISE: { label: 'Em Análise', className: 'bg-blue-50 text-blue-700' },
  PENDENTE_DOCS: { label: 'Pend. Docs', className: 'bg-yellow-50 text-yellow-700' },
  PENDENTE_COMPLEMENTACAO: { label: 'Pend. Compl.', className: 'bg-yellow-50 text-yellow-700' },
  PENDENTE_APROVACAO: { label: 'Pend. Aprovação', className: 'bg-yellow-50 text-yellow-700' },
  APROVADO: { label: 'Aprovado', className: 'bg-green-50 text-green-700' },
  APROVADO_RESSALVAS: { label: 'Ap. Ressalvas', className: 'bg-green-50 text-green-700' },
  REPROVADO: { label: 'Reprovado', className: 'bg-red-50 text-red-700' },
  BLOQUEADO: { label: 'Bloqueado', className: 'bg-red-50 text-red-700' },
  ARQUIVADO: { label: 'Arquivado', className: 'bg-gray-100 text-gray-600' },
  INATIVO: { label: 'Inativo', className: 'bg-gray-100 text-gray-600' },
};

export default function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' };
  return <span className={`badge ${cfg.className}`}>{cfg.label}</span>;
}
