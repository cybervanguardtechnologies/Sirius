export type EntityType = 'PF' | 'PJ';
export type ModuleType = 'KYC' | 'KYE' | 'KYS';

export type RiskLevel = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';

export type RecordStatus =
  | 'RASCUNHO'
  | 'EM_ANALISE'
  | 'PENDENTE_DOCS'
  | 'PENDENTE_COMPLEMENTACAO'
  | 'PENDENTE_APROVACAO'
  | 'APROVADO'
  | 'APROVADO_RESSALVAS'
  | 'REPROVADO'
  | 'BLOQUEADO'
  | 'ARQUIVADO'
  | 'INATIVO';

export type EmploymentType = 'CLT' | 'PJ' | 'ESTAGIO' | 'TERCEIRO' | 'TEMPORARIO';

export type Criticality = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';

export type DocStatus = 'ATIVO' | 'VENCIDO' | 'SUBSTITUIDO' | 'EXCLUIDO';

export type RequestType =
  | 'ACESSO'
  | 'CORRECAO'
  | 'ELIMINACAO'
  | 'PORTABILIDADE'
  | 'REVOGACAO_CONSENTIMENTO'
  | 'OPOSICAO'
  | 'RESTRICAO'
  | 'ANONIMIZACAO';

export type RequestStatus = 'ABERTA' | 'EM_ANALISE' | 'RESPONDIDA' | 'ENCERRADA' | 'CANCELADA';

export type ImportStatus = 'AGUARDANDO' | 'PROCESSANDO' | 'CONCLUIDO' | 'ERRO' | 'REVERTIDO';

export type ImportFormat = 'CSV' | 'XLSX' | 'JSON' | 'API';

export type LogAction =
  | 'LOGIN' | 'LOGOUT' | 'LOGIN_FALHA' | 'MFA_SUCESSO' | 'MFA_FALHA'
  | 'CRIAR' | 'EDITAR' | 'VISUALIZAR' | 'EXCLUIR' | 'RESTAURAR'
  | 'APROVAR' | 'REPROVAR' | 'BLOQUEAR' | 'ARQUIVAR'
  | 'UPLOAD_DOC' | 'DOWNLOAD_DOC' | 'EXPORTAR' | 'IMPORTAR'
  | 'ALTERAR_STATUS' | 'ALTERAR_RISCO' | 'ALTERAR_PERMISSAO'
  | 'ATENDER_LGPD' | 'ANONIMIZAR' | 'ELIMINAR_DADOS'
  | 'ALTERAR_CONFIG' | 'ALTERAR_POLITICA';

export type ScoreMethod = 'MANUAL' | 'AUTOMATICO' | 'HIBRIDO';

export type LegalBasis =
  | 'CONSENTIMENTO'
  | 'CONTRATO'
  | 'OBRIGACAO_LEGAL'
  | 'INTERESSE_LEGITIMO'
  | 'PROTECAO_CREDITO'
  | 'TUTELA_SAUDE'
  | 'OUTRO';

export const RISK_LEVELS: RiskLevel[] = ['BAIXO', 'MEDIO', 'ALTO', 'CRITICO'];

export const RECORD_STATUSES: RecordStatus[] = [
  'RASCUNHO', 'EM_ANALISE', 'PENDENTE_DOCS', 'PENDENTE_COMPLEMENTACAO',
  'PENDENTE_APROVACAO', 'APROVADO', 'APROVADO_RESSALVAS',
  'REPROVADO', 'BLOQUEADO', 'ARQUIVADO', 'INATIVO',
];

export const SYSTEM_ROLES = [
  'super_admin', 'admin', 'analista', 'aprovador',
  'leitura', 'auditoria', 'dpo',
] as const;
export type SystemRole = (typeof SYSTEM_ROLES)[number];
