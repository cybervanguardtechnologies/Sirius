# Sirius — Conformidade LGPD

> Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018)

---

## 1. Princípios Implementados

| Princípio (Art. 6º) | Implementação no Sirius |
|---|---|
| **Finalidade** | Campo `purpose` obrigatório em criação de cadastros e consultas sensíveis |
| **Adequação** | Base legal vinculada ao tratamento via `consent_records` |
| **Necessidade** | Minimização de dados: queries com `select` explícito, nunca `SELECT *` |
| **Livre acesso** | Módulo de localização de dados do titular em todas as bases |
| **Qualidade dos dados** | Validação de CPF/CNPJ, controle de duplicidade, versionamento |
| **Transparência** | Trilha de auditoria completa com finalidade declarada |
| **Segurança** | RBAC, criptografia, mascaramento, headers de segurança |
| **Prevenção** | Alertas de vencimento, revisão periódica, retenção parametrizável |
| **Não discriminação** | Sem decisões automatizadas discriminatórias no sistema |
| **Responsabilização** | Logs imutáveis, evidência de conformidade, registro de consentimento |

---

## 2. Bases Legais Suportadas

O sistema permite vincular uma das seguintes bases legais a cada tratamento:

| Base Legal | Código | Artigo LGPD |
|---|---|---|
| Consentimento | CONSENTIMENTO | Art. 7º, I |
| Execução de contrato | CONTRATO | Art. 7º, V |
| Obrigação legal | OBRIGACAO_LEGAL | Art. 7º, II |
| Interesse legítimo | INTERESSE_LEGITIMO | Art. 7º, IX |
| Proteção ao crédito | PROTECAO_CREDITO | Art. 7º, X |
| Tutela da saúde | TUTELA_SAUDE | Art. 7º, VIII |
| Outro | OUTRO | — |

---

## 3. Direitos do Titular (Art. 18)

| Direito | Tipo de Solicitação | Implementação |
|---|---|---|
| Confirmação e acesso | ACESSO | Localização de dados em KYC, KYE, KYS |
| Correção | CORRECAO | Edição de dados cadastrais |
| Anonimização | ANONIMIZACAO | Registro de ação com evidência |
| Bloqueio ou eliminação | ELIMINACAO | Exclusão lógica com justificativa |
| Portabilidade | PORTABILIDADE | Exportação de dados do titular |
| Informação sobre compartilhamento | ACESSO | Relatório LGPD de tratamento |
| Revogação do consentimento | REVOGACAO_CONSENTIMENTO | Registro com data e motivo |
| Oposição | OPOSICAO | Registro de oposição ao tratamento |
| Restrição | RESTRICAO | Limitação de tratamento |

---

## 4. Fluxo de Atendimento ao Titular

```
Solicitação recebida (Aberta)
     │
     ▼
Análise pelo DPO (Em Análise)
     │
     ├── Procedente → Executar ação → Registrar evidência → Responder (Respondida)
     │                                                            │
     │                                                            ▼
     │                                                       Encerrada
     │
     └── Improcedente → Fundamentar recusa → Responder (Respondida) → Encerrada
```

### Prazo: **15 dias úteis** a partir do recebimento (configurável)

---

## 5. Registro de Consentimento

Cada consentimento registrado contém:

| Campo | Descrição |
|---|---|
| entity_id | Entidade titular dos dados |
| purpose | Finalidade do tratamento |
| legal_basis | Base legal aplicável |
| given_at | Data do consentimento |
| revoked_at | Data da revogação (se aplicável) |
| evidence | IP, versão do termo, canal |
| recorded_by | Responsável pelo registro |

---

## 6. Políticas de Retenção

| Entidade | Categoria | Retenção | Base Legal | Descarte |
|---|---|---|---|---|
| Pessoa (KYC) | Dados cadastrais | 5 anos | Art. 16, LGPD | Anonimização |
| Colaborador (KYE) | Dados trabalhistas | 20 anos | CLT, Art. 11 | Eliminação |
| Fornecedor (KYS) | Dados societários | 10 anos | Código Civil | Arquivamento |
| Logs de auditoria | Trilha de auditoria | 5 anos | ISO 27001 | Eliminação |

---

## 7. Medidas Técnicas de Proteção

| Medida | Implementação |
|---|---|
| Criptografia em trânsito | HTTPS + HSTS |
| Criptografia em repouso | AES-256 para dados bancários |
| Mascaramento | CPF/CNPJ mascarados conforme perfil |
| Controle de acesso | RBAC com mínimo privilégio |
| Trilha de auditoria | Append-only, particionada |
| Minimização | Queries com select explícito |
| Pseudonimização | Preparado (fase 2) |
| Backup | Configurável (pg_dump + WAL) |

---

## 8. Relatório de Tratamento (ROPA)

O Relatório LGPD do Sirius contém:

1. Categoria do titular
2. Categorias de dados tratados
3. Finalidade do tratamento
4. Base legal vinculada
5. Compartilhamentos realizados
6. Política de retenção aplicável
7. Medidas de segurança
8. Histórico de acessos ao registro
9. Ações executadas (criação, edição, consulta, exportação)
10. Operador interno responsável
11. Status de solicitações do titular

---

*Sirius Platform v1.0 — Documentação LGPD*
