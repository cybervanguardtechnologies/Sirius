# Sirius — Manual do Usuário

> Plataforma Corporativa de Verificação e Compliance
> KYC · KYE · KYS

---

## Sumário

1. [Introdução](#1-introdução)
2. [Acesso ao Sistema](#2-acesso-ao-sistema)
3. [Dashboard](#3-dashboard)
4. [Módulo KYC — Clientes](#4-módulo-kyc--clientes)
5. [Módulo KYE — Colaboradores](#5-módulo-kye--colaboradores)
6. [Módulo KYS — Fornecedores](#6-módulo-kys--fornecedores)
7. [Documentos](#7-documentos)
8. [Importação de Dados](#8-importação-de-dados)
9. [Auditoria](#9-auditoria)
10. [Módulo LGPD](#10-módulo-lgpd)
11. [Relatórios](#11-relatórios)
12. [Alertas e Tarefas](#12-alertas-e-tarefas)
13. [Gestão de Usuários](#13-gestão-de-usuários)
14. [Configurações](#14-configurações)
15. [Perguntas Frequentes](#15-perguntas-frequentes)

---

## 1. Introdução

### 1.1 O que é o Sirius

O **Sirius** é uma plataforma web corporativa para gestão de processos de compliance e verificação cadastral, cobrindo três pilares:

- **KYC (Know Your Customer)** — Cadastro, análise e monitoramento de clientes pessoa física (PF) e pessoa jurídica (PJ)
- **KYE (Know Your Employee)** — Validação e acompanhamento de colaboradores, terceiros e candidatos
- **KYS (Know Your Supplier)** — Homologação, classificação e monitoramento de fornecedores e parceiros

### 1.2 Para quem é este manual

Este manual destina-se a todos os perfis de usuários do sistema:

| Perfil | Descrição |
|---|---|
| Super Administrador | Acesso irrestrito a todos os módulos e configurações |
| Administrador | Gestão operacional, usuários e parametrização |
| Analista | Cadastro, análise, importação e edição de registros |
| Aprovador | Aprovação e reprovação de cadastros |
| Leitura | Consulta e visualização (sem edição) |
| Auditoria / Compliance | Acesso a logs, trilha de auditoria e relatórios |
| Encarregado de Dados (DPO) | Módulo LGPD, relatórios de privacidade e atendimento ao titular |

### 1.3 Requisitos de acesso

- Navegador atualizado (Chrome, Firefox, Edge ou Safari)
- Resolução mínima: 1280 × 720 pixels
- Conexão com a internet
- Credenciais fornecidas pelo administrador do sistema

---

## 2. Acesso ao Sistema

### 2.1 Login

1. Acesse o endereço do sistema fornecido pela sua organização
2. Informe seu **e-mail** e **senha**
3. Clique em **Entrar**

Após o login, você será redirecionado ao **Dashboard**.

### 2.2 Segurança da sessão

- A sessão expira automaticamente após **15 minutos** de inatividade
- Após **5 tentativas de senha incorreta**, a conta é bloqueada temporariamente por 30 minutos
- Para desbloquear antes do prazo, solicite ao administrador
- Clique em **Sair** no menu lateral para encerrar a sessão de forma segura

### 2.3 Primeiro acesso

No primeiro acesso, o administrador pode exigir a troca de senha. Neste caso:

1. Informe a senha temporária recebida
2. Defina uma nova senha com no mínimo 8 caracteres
3. A nova senha deve conter letras maiúsculas, minúsculas, números e caracteres especiais

### 2.4 MFA (Autenticação em dois fatores)

Quando habilitado pelo administrador:

1. Após informar e-mail e senha, o sistema solicitará um código TOTP
2. Abra o aplicativo autenticador (Google Authenticator, Authy, etc.)
3. Informe o código de 6 dígitos exibido no aplicativo
4. Clique em **Verificar**

---

## 3. Dashboard

O Dashboard é a tela inicial do sistema e apresenta os principais indicadores operacionais:

### 3.1 Cartões de indicadores

| Indicador | Descrição |
|---|---|
| Clientes KYC | Total de cadastros de clientes ativos |
| Pendentes Aprovação | Cadastros aguardando decisão do aprovador |
| Colaboradores KYE | Total de colaboradores registrados |
| Fornecedores KYS | Total de fornecedores cadastrados |
| Docs Vencendo 30d | Documentos com vencimento nos próximos 30 dias |
| Revisões Vencidas | Cadastros com revisão periódica atrasada |
| LGPD Abertas | Solicitações de titulares em aberto |
| Aprovações Pendentes | Total geral de aprovações em espera |

### 3.2 Atividade recente

Exibe as últimas ações realizadas no sistema, incluindo criações, edições, aprovações e importações.

### 3.3 Alertas

Lista os alertas ativos que requerem atenção, como:

- Documentos próximos do vencimento
- Revisões cadastrais atrasadas
- SLA de workflow estourado
- Solicitações LGPD em atraso

---

## 4. Módulo KYC — Clientes

### 4.1 Visão geral

O módulo KYC permite o cadastro, análise e monitoramento de clientes pessoa física (PF) e pessoa jurídica (PJ), com workflow de aprovação, classificação de risco e gestão documental.

### 4.2 Listagem de clientes

A tela principal do KYC exibe uma tabela com todos os clientes cadastrados, com as seguintes colunas:

- Nome / Razão Social
- CPF / CNPJ (parcialmente mascarado conforme perfil)
- Tipo (PF / PJ)
- Status (badge colorido)
- Nível de Risco (indicador com cor)
- PEP (Pessoa Exposta Politicamente)
- Data de criação
- Analista responsável

#### Filtros disponíveis

| Filtro | Descrição |
|---|---|
| Busca livre | Nome, CPF, CNPJ, e-mail |
| Tipo | PF ou PJ |
| Status | Rascunho, Em Análise, Pendente Docs, Pendente Aprovação, Aprovado, Reprovado, Bloqueado, Arquivado |
| Nível de risco | Baixo, Médio, Alto, Crítico |
| Período de criação | Data inicial e final |
| Tags | Etiquetas associadas ao cadastro |
| Analista responsável | Filtrar por responsável |

#### Ações disponíveis

- **+ Novo Cadastro** — Abre formulário de criação
- **Importar** — Importação em lote via CSV/XLSX
- **Exportar** — Exportar resultados filtrados
- **Buscar** — Aplicar filtros

### 4.3 Cadastro de cliente PF

Para cadastrar uma pessoa física:

1. Clique em **+ Novo Cadastro**
2. Selecione tipo **Pessoa Física**
3. Preencha os campos obrigatórios:

| Campo | Obrigatório | Descrição |
|---|---|---|
| Nome completo | Sim | Nome conforme documento oficial |
| CPF | Sim | Validado automaticamente (algoritmo de dígito verificador) |
| Data de nascimento | Sim | Formato DD/MM/AAAA |
| RG | Não | Número do documento de identidade |
| Órgão expedidor | Não | Ex: SSP-SP |
| Nacionalidade | Não | Padrão: Brasileira |
| E-mail | Não | E-mail de contato |
| Telefone | Não | Com DDD |
| Profissão | Não | Ocupação declarada |
| Renda estimada | Não | Valor em reais |
| Origem dos recursos | Não | Descrição da origem |
| PEP | Sim | Marcar se Pessoa Exposta Politicamente |
| Descrição PEP | Condicional | Obrigatório se PEP = Sim |

4. Preencha o **endereço completo**
5. Informe a **finalidade do tratamento** e a **base legal** (LGPD)
6. Adicione **tags** e **observações** opcionais
7. Clique em **Salvar**

O registro será criado com status **Rascunho**.

### 4.4 Cadastro de cliente PJ

Para cadastrar uma pessoa jurídica:

1. Clique em **+ Novo Cadastro**
2. Selecione tipo **Pessoa Jurídica**
3. Preencha os campos obrigatórios:

| Campo | Obrigatório | Descrição |
|---|---|---|
| Razão social | Sim | Nome empresarial oficial |
| CNPJ | Sim | Validado automaticamente |
| Nome fantasia | Não | Nome comercial |
| Natureza jurídica | Não | Ex: Sociedade Limitada |
| CNAE principal | Não | Código de atividade econômica |
| Data de abertura | Não | Data de constituição |
| E-mail | Não | E-mail corporativo |
| Telefone | Não | Com DDD |
| Faturamento estimado | Não | Faturamento anual em reais |
| Origem dos recursos | Não | Descrição da origem |
| PEP | Sim | Se algum sócio é PEP |
| Representantes legais | Não | Lista de representantes com nome, CPF e cargo |

4. Preencha endereço, finalidade, base legal
5. Clique em **Salvar**

### 4.5 Workflow de análise

O ciclo de vida de um cadastro KYC segue o fluxo:

```
Rascunho → Em Análise → Pendente de Documentos → Pendente de Aprovação → Aprovado
                                                                        → Aprovado com Ressalvas
                                                                        → Reprovado
                                                                        → Bloqueado
```

| Status | Descrição |
|---|---|
| Rascunho | Cadastro inicial, ainda incompleto |
| Em Análise | Sob avaliação do analista |
| Pendente de Documentos | Aguardando envio de documentos obrigatórios |
| Pendente de Complementação | Aguardando informações adicionais |
| Pendente de Aprovação | Análise concluída, aguardando decisão do aprovador |
| Aprovado | Cadastro validado e liberado |
| Aprovado com Ressalvas | Aprovado com observações ou condições |
| Reprovado | Cadastro recusado (com justificativa obrigatória) |
| Bloqueado | Cadastro suspenso por razão grave |
| Arquivado | Registro inativado e arquivado |

**Regras importantes:**

- O **criador** do registro **não pode aprovar** o próprio cadastro (segregação de funções)
- A **reprovação** exige justificativa obrigatória
- A **aprovação** verifica se todos os documentos obrigatórios foram anexados
- Cada transição de status é registrada na trilha de auditoria

### 4.6 Classificação de risco

Cada cadastro possui um nível de risco:

| Nível | Cor | Periodicidade de revisão |
|---|---|---|
| Baixo | Verde | Anual (365 dias) |
| Médio | Amarelo | Semestral (180 dias) |
| Alto | Vermelho | Trimestral (90 dias) |
| Crítico | Vermelho escuro | Mensal (30 dias) |

**Alteração de risco:**

1. Acesse o detalhe do cadastro
2. Clique em **Alterar Risco**
3. Selecione o novo nível
4. Informe o score (0-100) se aplicável
5. Escreva a **justificativa** (obrigatória)
6. Confirme

A alteração é registrada no log de auditoria com o risco anterior e novo.

### 4.7 Detalhes do cadastro

A tela de detalhe exibe:

- **Dados cadastrais** — Informações pessoais ou societárias
- **Endereço** — Endereço completo
- **Documentos** — Lista de documentos anexados com status
- **Workflow** — Histórico de transições de status
- **Risco** — Nível, score e histórico de alterações
- **Base legal** — Finalidade e base legal vinculada (LGPD)
- **Auditoria** — Log de todas as ações no registro

---

## 5. Módulo KYE — Colaboradores

### 5.1 Visão geral

O módulo KYE permite o cadastro e validação de colaboradores internos, terceiros, estagiários e temporários.

### 5.2 Campos do cadastro

| Campo | Obrigatório | Descrição |
|---|---|---|
| Nome | Sim | Nome completo |
| CPF | Sim | Validado automaticamente |
| Matrícula | Sim | Identificação interna (única por tenant) |
| Cargo | Sim | Cargo ou função |
| Área / Departamento | Não | Setor de atuação |
| Gestor responsável | Não | Superior hierárquico |
| Data de admissão | Sim | Início do vínculo |
| Tipo de vínculo | Sim | CLT, PJ, Estágio, Terceiro ou Temporário |
| E-mail | Não | E-mail corporativo |
| Telefone | Não | Contato |
| Conflito de interesses | Sim | Declaração de conflito |
| Descrição do conflito | Condicional | Obrigatório se conflito = Sim |
| PEP | Sim | Se o colaborador ou cônjuge é PEP |
| Endereço | Não | Endereço residencial |

### 5.3 Validação e aprovação

O fluxo de validação do KYE segue a mesma estrutura do KYC:

1. Analista cria o cadastro (status: Rascunho)
2. Analista preenche dados e anexa documentos
3. Encaminha para aprovação
4. Aprovador valida ou rejeita

### 5.4 Funcionalidades específicas

- **Background check** — Registro de verificações de antecedentes
- **Treinamentos** — Controle de treinamentos obrigatórios com validade
- **Aceite de políticas** — Registro de aceite de políticas internas com versão e data
- **Data de desligamento** — Registro de término do vínculo

---

## 6. Módulo KYS — Fornecedores

### 6.1 Visão geral

O módulo KYS permite o cadastro, homologação e acompanhamento de fornecedores e parceiros comerciais.

### 6.2 Campos do cadastro

| Campo | Obrigatório | Descrição |
|---|---|---|
| Razão social | Sim | Nome empresarial oficial |
| CNPJ | Sim | Validado automaticamente |
| Tipo de fornecedor | Não | Ex: Tecnologia, Serviços, Consultoria |
| Categoria | Não | Classificação interna |
| Criticidade | Sim | Baixo, Médio, Alto ou Crítico |
| Contato principal | Não | Nome do contato |
| E-mail | Não | E-mail comercial |
| Telefone | Não | Telefone de contato |
| Endereço | Não | Endereço comercial |
| PEP | Não | Se algum sócio é PEP |
| Vencimento de documentos | Não | Data limite dos documentos |

### 6.3 Homologação

A homologação é o processo de validação formal do fornecedor:

1. Analista cadastra o fornecedor
2. Solicita documentos obrigatórios (certidões, contrato social, etc.)
3. Avalia criticidade e risco
4. Encaminha para homologação
5. Aprovador homologa ou rejeita

### 6.4 Documentos vencendo

O sistema monitora automaticamente documentos com vencimento próximo:

- Acesse **KYS → Documentos Vencendo**
- Filtrar por período (padrão: 30 dias)
- Enviar alertas para os responsáveis

### 6.5 Criticidade

| Nível | Impacto |
|---|---|
| Baixo | Fornecedor não crítico, fácil substituição |
| Médio | Impacto moderado em caso de falha |
| Alto | Fornecedor relevante, difícil substituição |
| Crítico | Acesso a dados sensíveis ou operação essencial |

---

## 7. Documentos

### 7.1 Upload de documentos

1. Acesse o detalhe do cadastro (KYC, KYE ou KYS)
2. Vá à aba **Documentos**
3. Clique em **Upload**
4. Selecione o **tipo de documento** (ex: RG, CNPJ, Certidão)
5. Anexe o arquivo (formatos aceitos: PDF, JPG, PNG)
6. Informe **data de emissão** e **validade** (se aplicável)
7. Clique em **Enviar**

### 7.2 Restrições

- Tamanho máximo por arquivo: **10 MB** (configurável)
- Tipos de documento parametrizáveis pelo administrador
- Cada tipo pode ter obrigatoriedade definida por módulo (KYC PF, KYC PJ, KYE, KYS)

### 7.3 Status do documento

| Status | Descrição |
|---|---|
| Ativo | Documento válido e vigente |
| Vencido | Prazo de validade expirado |
| Substituído | Nova versão foi enviada |
| Excluído | Removido logicamente |

### 7.4 Checklist documental

Ao aprovar um cadastro, o sistema verifica automaticamente se todos os documentos obrigatórios foram anexados. Se houver pendência, a aprovação é bloqueada com a lista de documentos faltantes.

### 7.5 Versionamento

Ao reenviar um documento do mesmo tipo, o anterior é automaticamente marcado como **Substituído**, mantendo o histórico completo.

---

## 8. Importação de Dados

### 8.1 Formatos suportados

| Formato | Extensão |
|---|---|
| CSV | .csv |
| Excel | .xlsx |
| JSON | .json |

### 8.2 Como importar

1. Acesse **Importações** no menu lateral
2. Clique em **Nova Importação**
3. Selecione o **tipo de entidade** (KYC PF, KYC PJ, KYE, KYS)
4. Faça upload do arquivo
5. O sistema exibirá uma **pré-visualização** dos dados
6. Verifique o **mapeamento de colunas** (automático ou manual)
7. Clique em **Processar**

### 8.3 Templates

O sistema fornece templates prontos para download:

| Template | Arquivo |
|---|---|
| KYC Pessoa Física | `templates/import_kyc_pf.csv` |
| KYC Pessoa Jurídica | `templates/import_kyc_pj.csv` |
| KYE Colaboradores | `templates/import_kye.csv` |
| KYS Fornecedores | `templates/import_kys.csv` |

### 8.4 Validação

Durante o processamento, cada linha é validada:

- Formato de CPF/CNPJ
- Campos obrigatórios
- Duplicidade (CPF, CNPJ ou matrícula já existente)
- Formato de datas
- Valores numéricos

### 8.5 Resultados

Após a importação, o sistema exibe:

| Indicador | Descrição |
|---|---|
| Total de linhas | Quantidade total no arquivo |
| Sucesso | Registros importados com sucesso |
| Erros | Linhas com falha de validação |
| Ignorados | Linhas duplicadas ou já existentes |

É possível **baixar o relatório de erros** com detalhes por linha e campo.

### 8.6 Rollback

Caso a importação contenha erros ou dados incorretos:

1. Acesse o detalhe da importação
2. Clique em **Reverter Lote**
3. Informe a **justificativa** (obrigatória)
4. Os registros importados serão excluídos logicamente

---

## 9. Auditoria

### 9.1 Trilha de auditoria

O sistema registra automaticamente todas as ações relevantes:

| Ação | Descrição |
|---|---|
| LOGIN / LOGOUT | Acesso e encerramento de sessão |
| LOGIN_FALHA | Tentativa de login com senha incorreta |
| CRIAR | Criação de registro |
| EDITAR | Alteração de dados |
| VISUALIZAR | Consulta a registro |
| EXCLUIR | Exclusão lógica |
| APROVAR / REPROVAR | Decisão sobre cadastro |
| BLOQUEAR | Bloqueio de registro |
| UPLOAD_DOC / DOWNLOAD_DOC | Envio ou download de documento |
| EXPORTAR | Exportação de dados |
| IMPORTAR | Importação de lote |
| ALTERAR_STATUS | Mudança de status no workflow |
| ALTERAR_RISCO | Alteração de nível de risco |
| ALTERAR_PERMISSAO | Mudança em perfis ou permissões |
| ATENDER_LGPD | Resposta a solicitação de titular |
| ALTERAR_CONFIG | Mudança em configurações do sistema |

### 9.2 Informações registradas

Cada entrada no log contém:

- **Usuário** — Quem realizou a ação
- **Perfil** — Papel do usuário no momento
- **Data e hora** — Timestamp preciso
- **IP** — Endereço IP de origem
- **Ação** — Tipo de operação
- **Módulo** — Área do sistema
- **Entidade** — Registro afetado (com identificador)
- **Finalidade** — Motivação declarada
- **Resultado** — Sucesso ou falha
- **Metadados** — Dados adicionais (ex: risco anterior/novo)

### 9.3 Consulta de logs

1. Acesse **Auditoria** no menu lateral
2. Use os filtros disponíveis:
   - Usuário
   - Ação
   - Módulo
   - Entidade
   - Período
3. Os resultados são exibidos em ordem cronológica decrescente

### 9.4 Proteção da trilha

- Os logs de auditoria são **append-only** (somente inserção, sem edição ou exclusão)
- A tabela é **particionada por mês** para desempenho e retenção
- O acesso à auditoria é restrito aos perfis: Super Admin, Admin, Auditoria e DPO

---

## 10. Módulo LGPD

### 10.1 Visão geral

O módulo LGPD permite o atendimento aos direitos dos titulares de dados conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).

### 10.2 Localização de dados do titular

1. Acesse **LGPD** no menu lateral
2. Clique em **Localizar Titular**
3. Informe CPF, CNPJ, nome ou e-mail
4. O sistema buscará em todas as bases: KYC, KYE, KYS
5. Exibirá todos os registros encontrados com origem e dados coletados

### 10.3 Tipos de solicitação

| Tipo | Descrição |
|---|---|
| Acesso | Titular solicita acesso aos seus dados |
| Correção | Titular solicita retificação de dados |
| Eliminação | Titular solicita exclusão de seus dados |
| Portabilidade | Titular solicita transferência a outro controlador |
| Revogação de consentimento | Titular revoga consentimento previamente dado |
| Oposição | Titular se opõe a tratamento específico |
| Restrição | Titular solicita limitação do tratamento |
| Anonimização | Titular solicita anonimização dos dados |

### 10.4 Registrando uma solicitação

1. Clique em **Nova Solicitação**
2. Preencha:
   - Nome do titular
   - Documento (CPF/CNPJ)
   - E-mail de contato
   - Tipo de solicitação
   - Canal de recebimento (e-mail, portal, chat, presencial)
   - Descrição
3. O sistema atribui um **prazo de 15 dias úteis** automaticamente
4. A solicitação inicia com status **Aberta**

### 10.5 Fluxo de atendimento

```
Aberta → Em Análise → Respondida → Encerrada
                                  → Cancelada (se improcedente)
```

### 10.6 Registro de consentimento

O sistema mantém registro de:

- Consentimentos dados (com data, finalidade e base legal)
- Revogações (com data e motivo)
- Evidências (IP, versão do termo)

### 10.7 Políticas de retenção

Configuradas pelo administrador, definem:

- Tipo de entidade
- Categoria de dados
- Prazo de retenção (em dias)
- Base legal
- Método de descarte (anonimização, eliminação ou arquivamento)

---

## 11. Relatórios

### 11.1 Tipos de relatórios

| Relatório | Descrição |
|---|---|
| Resumo KYC | Cadastros por status, risco e tipo |
| Distribuição de Risco | Entidades classificadas por nível de risco |
| Produtividade | Ações por analista no período |
| Atividade de Auditoria | Resumo de ações e acessos |
| Documentos Vencidos | Documentos com validade expirada |
| Revisões Pendentes | Cadastros com revisão periódica atrasada |
| Relatório LGPD | Tratamento de dados por titular |
| Importações | Histórico de importações com resultados |
| Alertas | Alertas emitidos no período |
| Compliance Geral | Visão consolidada de conformidade |
| KPIs Operacionais | Indicadores de desempenho operacional |

### 11.2 Gerando um relatório

1. Acesse **Relatórios** no menu lateral
2. Selecione o tipo de relatório desejado
3. Defina o período e parâmetros
4. Selecione o formato (PDF ou CSV)
5. Clique em **Gerar**
6. O relatório estará disponível para download

### 11.3 Relatório LGPD de Tratamento

Relatório específico para atendimento à LGPD, contendo:

- Categoria do titular
- Dados coletados
- Finalidade do tratamento
- Base legal vinculada
- Compartilhamentos realizados
- Política de retenção aplicável
- Histórico de acessos ao registro
- Ações executadas
- Status das solicitações do titular

---

## 12. Alertas e Tarefas

### 12.1 Tipos de alerta

| Alerta | Descrição |
|---|---|
| DOC_VENCENDO | Documento próximo do vencimento |
| REVISAO_VENCIDA | Revisão periódica de cadastro atrasada |
| SLA_ESTOURO | Prazo de etapa do workflow estourado |
| PENDENCIA_LONGA | Cadastro pendente há muitos dias |
| LGPD_ATRASO | Solicitação LGPD com prazo vencido |
| IMPORTACAO_ERRO | Importação finalizada com erros |
| ALTERACAO_CRITICA | Alteração em campo sensível de cadastro |

### 12.2 Visualização

- Alertas não lidos são destacados no Dashboard
- O menu lateral exibe o contador de alertas pendentes
- Clique no alerta para navegar ao registro relacionado
- Marque como lido após tratamento

### 12.3 Tarefas

Tarefas são itens de ação atribuídos a usuários:

- Podem ser criadas manualmente ou geradas automaticamente pelo workflow
- Possuem **prazo** e **prioridade** (1 a 5)
- Podem ser vinculadas a uma entidade (cliente, colaborador, fornecedor)
- São encerradas pelo responsável ao concluir a ação

---

## 13. Gestão de Usuários

### 13.1 Listagem de usuários

Acesse **Usuários** no menu lateral para ver todos os usuários do sistema:

- Nome, e-mail, perfil, status (ativo/inativo), último login

### 13.2 Criando um usuário

1. Clique em **Novo Usuário**
2. Informe nome, e-mail e senha temporária
3. Selecione um ou mais perfis
4. Clique em **Criar**
5. O novo usuário receberá as credenciais por e-mail (quando SMTP configurado)

### 13.3 Perfis e permissões

| Perfil | Criar | Editar | Aprovar | Exportar | Auditoria | LGPD | Config |
|---|---|---|---|---|---|---|---|
| Super Admin | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Admin | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ |
| Analista | ✓ | ✓ | — | ✓ | — | — | — |
| Aprovador | — | — | ✓ | ✓ | — | — | — |
| Leitura | — | — | — | — | — | — | — |
| Auditoria | — | — | — | ✓ | ✓ | — | — |
| DPO | — | — | — | ✓ | ✓ | ✓ | — |

### 13.4 Desativação e desbloqueio

- **Desativar**: Remove acesso do usuário sem excluí-lo (preserva histórico)
- **Desbloquear**: Libera conta bloqueada por tentativas de senha

### 13.5 Regras de segurança

- Apenas **Super Admin** pode atribuir o perfil Super Admin a outros usuários
- O sistema registra quem concedeu cada permissão e quando
- Alterações de perfil são registradas na trilha de auditoria

---

## 14. Configurações

### 14.1 Parâmetros do sistema

| Configuração | Descrição |
|---|---|
| Prazo de revisão por risco | Dias para revisão por nível de risco |
| Dupla aprovação | Exigir dois aprovadores para registros críticos |
| Tipos de documento | Cadastro de tipos com obrigatoriedade |
| Motivos de reprovação | Lista de motivos padronizados |
| Motivos de bloqueio | Lista de motivos de bloqueio |
| Tipos de fornecedor | Categorias de fornecedores |
| Políticas de retenção | Prazos e métodos de descarte |
| Templates de importação | Mapeamento padrão de colunas |

### 14.2 Lookup tables

Tabelas auxiliares parametrizáveis:

- Motivos de reprovação
- Motivos de bloqueio
- Tipos de fornecedor
- Categorias de cliente
- Áreas e departamentos

### 14.3 Workflow

O administrador pode configurar:

- Etapas do workflow por tipo de entidade
- Transições permitidas entre etapas
- Perfis autorizados em cada transição
- Obrigatoriedade de justificativa
- SLA por etapa (em horas)
- Exigência de dupla aprovação

---

## 15. Perguntas Frequentes

### Esqueci minha senha
Solicite ao administrador o reset da senha. O sistema enviará um e-mail com link para redefinição (quando SMTP configurado).

### Minha conta está bloqueada
Após 5 tentativas incorretas, a conta é bloqueada por 30 minutos. Aguarde ou solicite desbloqueio ao administrador.

### Como exportar dados?
Na listagem de qualquer módulo, aplique os filtros desejados e clique em **Exportar**. Os dados serão baixados em formato CSV.

### Como alterar o risco de um cadastro?
Acesse o detalhe do registro, clique em **Alterar Risco**, selecione o novo nível e informe a justificativa obrigatória.

### Posso aprovar um cadastro que eu mesmo criei?
Não. O sistema impede que o criador aprove o próprio registro (segregação de funções).

### Como funciona o mascaramento de CPF/CNPJ?
CPFs são exibidos como `123.***.***-00` e CNPJs como `12.***.***/****-90` para perfis com acesso restrito. Perfis com permissão total visualizam o documento completo.

### Qual a diferença entre exclusão e arquivamento?
- **Exclusão lógica**: O registro é marcado como excluído e não aparece nas buscas, mas é preservado no banco de dados
- **Arquivamento**: O registro é movido para status Arquivado, mas permanece visível em consultas com filtro específico

### Como atender uma solicitação LGPD?
Acesse **LGPD**, localize a solicitação, analise os dados do titular, execute a ação solicitada (correção, eliminação, etc.) e registre a resposta no sistema.

---

## Suporte

Em caso de dúvidas ou problemas técnicos, entre em contato com a equipe de suporte da sua organização.

---

*Sirius Platform v1.0 — Manual do Usuário*
