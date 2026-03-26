const RISK_MAP: Record<string, { label: string; dot: string; text: string }> = {
  BAIXO: { label: 'Baixo', dot: 'bg-green-500', text: 'text-green-700' },
  MEDIO: { label: 'Médio', dot: 'bg-yellow-500', text: 'text-yellow-700' },
  ALTO: { label: 'Alto', dot: 'bg-red-500', text: 'text-red-700' },
  CRITICO: { label: 'Crítico', dot: 'bg-red-900', text: 'text-red-900' },
};

export default function RiskBadge({ risk }: { risk: string }) {
  const cfg = RISK_MAP[risk] ?? RISK_MAP.BAIXO;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${cfg.text}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
