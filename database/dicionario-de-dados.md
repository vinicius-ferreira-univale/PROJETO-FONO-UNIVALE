# Dicionário de dados

> **Gerado a partir de [01_schema.sql](01_schema.sql)**, que é a fonte da verdade. Ao mudar o schema (migração), gere de novo.
> Diagrama: [der.mmd](der.mmd). Regras de negócio de cada tabela: [docs/modulos/](../docs/modulos/). Índice geral: [docs/SPEC.md](../docs/SPEC.md).

## Visão por grupos

### Pessoas e acesso
| Tabela | Para que serve |
|---|---|
| [`PESSOAS`](#pessoas) | Dados comuns de todas as pessoas; `tipo_pessoa` define a única categoria. |
| [`PROFESSORES`](#professores) | Professores (login). `coordenador = 1` soma o perfil COORDENADOR. |
| [`ALUNOS`](#alunos) | Alunos extensionistas (login). |
| [`FUNCIONARIOS`](#funcionarios) | Secretária e demais colaboradores (login). |
| [`PACIENTES`](#pacientes) | Prontuário, local físico, CNS e situação clínica. |
| [`RESPONSAVEIS`](#responsaveis) | Responsáveis por pacientes (nome, CPF e WhatsApp vêm de `PESSOAS`). |
| [`RESPONSAVEIS_PACIENTES`](#responsaveis_pacientes) | Responsável ↔ paciente (N:N), com grau de parentesco. |
| [`PERFIS`](#perfis) | Perfis de acesso: PROFESSOR, COORDENADOR, ALUNO, FUNCIONARIO. |
| [`PERMISSOES`](#permissoes) | Catálogo de ações com código fixo. |
| [`PERFIS_PERMISSOES`](#perfis_permissoes) | Permissões de cada perfil, com escopo TODOS/VINCULADOS. Sem linha = negado. |

### Acadêmico
| Tabela | Para que serve |
|---|---|
| [`PERIODOS_LETIVOS`](#periodos_letivos) | Semestres (ex.: 2026/2). |
| [`GRUPOS`](#grupos) | Grupos de alunos (só organização). |
| [`MATRICULAS`](#matriculas) | Aluno em um grupo num período; um grupo ATIVO por aluno por período. |

### Pacientes e atendimentos
| Tabela | Para que serve |
|---|---|
| [`PACIENTES_ALUNOS`](#pacientes_alunos) | Aluno responsável pelo paciente, com histórico; um atual por paciente. |
| [`PACIENTES_SITUACOES_HISTORICOS`](#pacientes_situacoes_historicos) | Mudanças de situação do paciente, com motivo e quem fez. |
| [`CLINICAS`](#clinicas) | Áreas de atendimento ("exames"). |
| [`ATENDIMENTOS`](#atendimentos) | A consulta: paciente, data/hora agendada e real, situação, falta. |
| [`ATENDIMENTOS_CLINICAS`](#atendimentos_clinicas) | Clínicas envolvidas no atendimento (N:N). |
| [`ATENDIMENTOS_PARTICIPANTES`](#atendimentos_participantes) | Equipe do atendimento (aluno ou professor); um SUPERVISIONOU por atendimento. |

### Documentos clínicos
| Tabela | Para que serve |
|---|---|
| [`EVOLUCOES`](#evolucoes) | Evolução do atendimento (1:1), com aprovação. |
| [`EVOLUCOES_HISTORICOS`](#evolucoes_historicos) | Textos anteriores da evolução. |
| [`MODELOS_TEXTO`](#modelos_texto) | Textos-padrão que viram botões na tela da evolução. |
| [`PTDS`](#ptds) | Planejamento Terapêutico Diário (1 por atendimento), duas aprovações. |
| [`PTGS`](#ptgs) | Planejamento Terapêutico Geral (1 por paciente). |
| [`ANAMNESES`](#anamneses) | As 4 anamneses/triagens; resposta em JSON + versão do formulário. |

### Sistema
| Tabela | Para que serve |
|---|---|
| [`CONFIGURACOES`](#configuracoes) | Chave/valor (ex.: `drive_pasta_raiz_id`, `vivver_url`). |
| [`ATENDIMENTOS_PASTAS_DRIVE`](#atendimentos_pastas_drive) | Pasta do Drive de cada atendimento, com sequência por paciente. |
| [`NOTIFICACOES`](#notificacoes) | Quadro de avisos (geral ou para um perfil). |
| [`NOTIFICACOES_LEITURAS`](#notificacoes_leituras) | Quem já leu cada aviso. |
| [`LOGS_AUDITORIA`](#logs_auditoria) | Trilha de auditoria (LGPD), com o antes e o depois em JSON. |

### Views
| View | Para que serve |
|---|---|
| `VW_LOGINS` | Login: une as três categorias que acessam o sistema (perfil = categoria). |
| `VW_ACESSO_ALUNO_PACIENTE` | Pacientes que cada aluno pode ver (escopo VINCULADOS — RN07). |
| `VW_PERMISSOES_PESSOA` | Permissões efetivas de cada pessoa ativa (perfil + COORDENADOR — RN05, RN06). |

Todos os documentos clínicos (`EVOLUCOES`, `PTDS`, `PTGS`, `ANAMNESES`) têm as mesmas colunas de controle: `situacao`, `id_pessoa_criacao`, `data_hora_criacao`, `id_pessoa_ultima_alteracao`, `data_hora_ultima_alteracao`, `id_professor_aprovacao`, `data_hora_aprovacao`.

## Convenções do modelo

- Tabelas no plural em MAIÚSCULAS; atributos no singular em minúsculas; palavras separadas por `_`.
- PK simples `INT AUTO_INCREMENT` chamada `id_<tabela no singular>`; **sem chaves compostas** (associativas têm PK própria + `UNIQUE` no par).
- FK com o nome da PK referenciada; papéis com sufixo (`id_pessoa_criacao`, `id_professor_aprovacao`).
- Constraints: `uk_<tabela>_*`, `chk_<tabela>_*`, `fk_<tabela>_<referência>[_papel]`, `idx_<tabela>_*`.
- `situacao` em VARCHAR com CHECK, em vez de ENUM. Data e hora em `DATETIME` com prefixo `data_hora_`; só data em `DATE` com prefixo `data_`.
- Exclusão de dados clínicos bloqueada com `ON DELETE RESTRICT`. Colunas usadas em CHECK ou em coluna gerada usam `ON UPDATE RESTRICT` (exigência do MySQL; as PKs não mudam).
- "No máximo um X por Y" usa **coluna gerada + UNIQUE**: vale NULL quando a regra não se aplica, e o UNIQUE aceita vários NULL.
- Garantias que ficam na API (o banco não cobre): o subtipo bate com `PESSOAS.tipo_pessoa` (RN01); pasta do Drive e anamnese são do mesmo paciente do atendimento (RN43); e-mail de login único entre categorias (RN04).

## Tabelas

### ALUNOS

Alunos extensionistas (login).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_aluno` **PK** | INT | não | auto_increment |  |
| `id_pessoa` **FK** | INT | não |  |  |
| `ra` | VARCHAR(30) | não |  |  |
| `email_login` | VARCHAR(100) | não |  |  |
| `senha_hash` | VARCHAR(255) | não |  |  |
| `ultimo_acesso` | DATETIME | sim |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Chaves estrangeiras**

- `id_pessoa` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_alunos_pessoas`

**Unicidade**

- `uk_alunos_pessoa`: (id_pessoa)
- `uk_alunos_ra`: (ra)
- `uk_alunos_email_login`: (email_login)

**Regras (CHECK)**

- `chk_alunos_situacao`: `situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO')`

### ANAMNESES

As 4 anamneses/triagens; resposta em JSON + versão do formulário.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_anamnese` **PK** | INT | não | auto_increment |  |
| `id_paciente` **FK** | INT | não |  |  |
| `id_atendimento` **FK** | INT | sim |  | opcional; a API confere que é do mesmo paciente |
| `tipo_formulario` | VARCHAR(40) | não |  |  |
| `versao_formulario` | VARCHAR(10) | não |  | versão do esquema do formulário |
| `data_avaliacao` | DATE | não |  |  |
| `queixa_principal` | TEXT | sim |  |  |
| `encaminhado_por` | VARCHAR(255) | sim |  |  |
| `resposta` | JSON | não |  |  |
| `situacao` | VARCHAR(25) | não | 'RASCUNHO' |  |
| `id_pessoa_criacao` **FK** | INT | não |  |  |
| `data_hora_criacao` | DATETIME | não | CURRENT_TIMESTAMP |  |
| `id_pessoa_ultima_alteracao` **FK** | INT | sim |  |  |
| `data_hora_ultima_alteracao` | DATETIME | sim |  |  |
| `id_professor_aprovacao` **FK** | INT | sim |  |  |
| `data_hora_aprovacao` | DATETIME | sim |  |  |

**Chaves estrangeiras**

- `id_paciente` → `PACIENTES.id_paciente` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_anamneses_pacientes`
- `id_atendimento` → `ATENDIMENTOS.id_atendimento` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_anamneses_atendimentos`
- `id_pessoa_criacao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_anamneses_pessoas_criacao`
- `id_pessoa_ultima_alteracao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_anamneses_pessoas_ultima_alteracao`
- `id_professor_aprovacao` → `PROFESSORES.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_anamneses_professores_aprovacao`

**Regras (CHECK)**

- `chk_anamneses_tipo_formulario`: `tipo_formulario IN ( 'TRIAGEM_INFANTIL_MO', 'TRIAGEM_ADULTO', 'ANAMNESE_VOCAL', 'ANAMNESE_LINGUAGEM_INFANTIL' )`
- `chk_anamneses_resposta`: `JSON_VALID(resposta)`
- `chk_anamneses_situacao`: `situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')`
- `chk_anamneses_aprovacao`: ` (situacao = 'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL) OR (situacao <> 'APROVADO' AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)`

**Índices**

- `idx_anamneses_paciente`: (id_paciente)
- `idx_anamneses_atendimento`: (id_atendimento)
- `idx_anamneses_tipo_formulario`: (tipo_formulario)
- `idx_anamneses_situacao`: (situacao)

### ATENDIMENTOS

A consulta: paciente, data/hora agendada e real, situação, falta.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_atendimento` **PK** | INT | não | auto_increment |  |
| `id_paciente` **FK** | INT | não |  |  |
| `data_hora_agendada` | DATETIME | não |  |  |
| `data_hora_atendimento` | DATETIME | sim |  |  |
| `situacao` | VARCHAR(20) | não | 'AGENDADO' |  |
| `falta_justificada` | TINYINT(1) | sim |  | só quando situacao = FALTOU |
| `justificativa_situacao` | VARCHAR(500) | sim |  | motivo da falta/cancelamento |
| `id_pessoa_situacao` **FK** | INT | sim |  | quem registrou falta/cancelamento |
| `data_hora_situacao` | DATETIME | sim |  |  |

**Chaves estrangeiras**

- `id_paciente` → `PACIENTES.id_paciente` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_atendimentos_pacientes`
- `id_pessoa_situacao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_atendimentos_pessoas_situacao`

**Regras (CHECK)**

- `chk_atendimentos_situacao`: `situacao IN ('AGENDADO', 'REALIZADO', 'CANCELADO', 'FALTOU', 'REMARCADO')`
- `chk_atendimentos_falta`: `(situacao = 'FALTOU') = (falta_justificada IS NOT NULL)`

**Índices**

- `idx_atendimentos_paciente`: (id_paciente)
- `idx_atendimentos_data_hora_agendada`: (data_hora_agendada)

### ATENDIMENTOS_CLINICAS

Clínicas envolvidas no atendimento (N:N).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_atendimento_clinica` **PK** | INT | não | auto_increment |  |
| `id_atendimento` **FK** | INT | não |  |  |
| `id_clinica` **FK** | INT | não |  |  |
| `observacao` | VARCHAR(500) | sim |  |  |

**Chaves estrangeiras**

- `id_atendimento` → `ATENDIMENTOS.id_atendimento` (ON DELETE CASCADE, ON UPDATE CASCADE) — `fk_atendimentos_clinicas_atendimentos`
- `id_clinica` → `CLINICAS.id_clinica` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_atendimentos_clinicas_clinicas`

**Unicidade**

- `uk_atendimentos_clinicas_atendimento_clinica`: (id_atendimento, id_clinica)

**Índices**

- `idx_atendimentos_clinicas_clinica`: (id_clinica)

### ATENDIMENTOS_PARTICIPANTES

Equipe do atendimento (aluno ou professor); um SUPERVISIONOU por atendimento.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_atendimento_participante` **PK** | INT | não | auto_increment |  |
| `id_atendimento` **FK** | INT | não |  |  |
| `id_aluno` **FK** | INT | sim |  |  |
| `id_professor` **FK** | INT | sim |  |  |
| `tipo_participacao` | VARCHAR(20) | não |  |  |
| `autor_evolucao` | TINYINT(1) | não | 0 |  |
| `observacao` | VARCHAR(500) | sim |  |  |
| `responsavel_unico` | INT | sim | gerada: `CASE WHEN tipo_participacao = 'SUPERVISIONOU' THEN id_atendimento END` |  |

**Chaves estrangeiras**

- `id_atendimento` → `ATENDIMENTOS.id_atendimento` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_atendimentos_participantes_atendimentos`
- `id_aluno` → `ALUNOS.id_aluno` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_atendimentos_participantes_alunos`
- `id_professor` → `PROFESSORES.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_atendimentos_participantes_professores`

**Unicidade**

- `uk_atendimentos_participantes_um_responsavel`: (responsavel_unico)
- `uk_atendimentos_participantes_aluno`: (id_atendimento, id_aluno)
- `uk_atendimentos_participantes_professor`: (id_atendimento, id_professor)

**Regras (CHECK)**

- `chk_atendimentos_participantes_aluno_ou_professor`: `(id_aluno IS NULL) <> (id_professor IS NULL)`
- `chk_atendimentos_participantes_tipo`: `tipo_participacao IN ('EXECUTOU', 'ACOMPANHOU', 'SUPERVISIONOU')`
- `chk_atendimentos_participantes_supervisao`: `tipo_participacao <> 'SUPERVISIONOU' OR id_professor IS NOT NULL`

**Índices**

- `idx_atendimentos_participantes_aluno`: (id_aluno)
- `idx_atendimentos_participantes_professor`: (id_professor)

### ATENDIMENTOS_PASTAS_DRIVE

Pasta do Drive de cada atendimento, com sequência por paciente.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_atendimento_pasta_drive` **PK** | INT | não | auto_increment |  |
| `id_atendimento` **FK** | INT | não |  |  |
| `id_paciente` **FK** | INT | não |  |  |
| `sequencia` | INT | não |  |  |
| `drive_folder_id` | VARCHAR(100) | não |  | nomes da API do Google |
| `drive_folder_url` | VARCHAR(500) | não |  |  |
| `nome_pasta` | VARCHAR(255) | não |  |  |
| `id_pessoa_criacao` **FK** | INT | não |  | quem fez o 1º envio |
| `data_hora_criacao` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_atendimento` → `ATENDIMENTOS.id_atendimento` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_atendimentos_pastas_drive_atendimentos`
- `id_paciente` → `PACIENTES.id_paciente` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_atendimentos_pastas_drive_pacientes`
- `id_pessoa_criacao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_atendimentos_pastas_drive_pessoas_criacao`

**Unicidade**

- `uk_atendimentos_pastas_drive_atendimento`: (id_atendimento)
- `uk_atendimentos_pastas_drive_folder`: (drive_folder_id)
- `uk_atendimentos_pastas_drive_sequencia`: (id_paciente, sequencia)

### CLINICAS

Áreas de atendimento ("exames").

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_clinica` **PK** | INT | não | auto_increment |  |
| `clinica` | VARCHAR(50) | não |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Unicidade**

- `uk_clinicas_clinica`: (clinica)

**Regras (CHECK)**

- `chk_clinicas_situacao`: `situacao IN ('ATIVO', 'INATIVO')`

### CONFIGURACOES

Chave/valor (ex.: `drive_pasta_raiz_id`, `vivver_url`).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_configuracao` **PK** | INT | não | auto_increment |  |
| `chave` | VARCHAR(100) | não |  | ex.: drive_pasta_raiz_id, vivver_url |
| `valor` | VARCHAR(1000) | não |  |  |
| `descricao` | VARCHAR(255) | sim |  |  |
| `id_pessoa_alteracao` **FK** | INT | sim |  |  |
| `data_hora_alteracao` | DATETIME | não | CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_pessoa_alteracao` → `PESSOAS.id_pessoa` (ON DELETE SET NULL, ON UPDATE CASCADE) — `fk_configuracoes_pessoas_alteracao`

**Unicidade**

- `uk_configuracoes_chave`: (chave)

### EVOLUCOES

Evolução do atendimento (1:1), com aprovação.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_evolucao` **PK** | INT | não | auto_increment |  |
| `id_atendimento` **FK** | INT | não |  |  |
| `texto` | TEXT | não |  |  |
| `situacao` | VARCHAR(25) | não | 'RASCUNHO' |  |
| `id_pessoa_criacao` **FK** | INT | não |  | aluno ou professor |
| `data_hora_criacao` | DATETIME | não | CURRENT_TIMESTAMP |  |
| `id_pessoa_ultima_alteracao` **FK** | INT | sim |  |  |
| `data_hora_ultima_alteracao` | DATETIME | sim |  |  |
| `id_professor_aprovacao` **FK** | INT | sim |  |  |
| `data_hora_aprovacao` | DATETIME | sim |  |  |

**Chaves estrangeiras**

- `id_atendimento` → `ATENDIMENTOS.id_atendimento` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_evolucoes_atendimentos`
- `id_pessoa_criacao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_evolucoes_pessoas_criacao`
- `id_pessoa_ultima_alteracao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_evolucoes_pessoas_ultima_alteracao`
- `id_professor_aprovacao` → `PROFESSORES.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_evolucoes_professores_aprovacao`

**Unicidade**

- `uk_evolucoes_atendimento`: (id_atendimento)

**Regras (CHECK)**

- `chk_evolucoes_situacao`: `situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')`
- `chk_evolucoes_aprovacao`: ` (situacao = 'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL) OR (situacao <> 'APROVADO' AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)`

**Índices**

- `idx_evolucoes_situacao`: (situacao)

### EVOLUCOES_HISTORICOS

Textos anteriores da evolução.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_evolucao_historico` **PK** | INT | não | auto_increment |  |
| `id_evolucao` **FK** | INT | não |  |  |
| `texto_anterior` | TEXT | não |  |  |
| `id_pessoa_alteracao` **FK** | INT | não |  |  |
| `data_hora_alteracao` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_evolucao` → `EVOLUCOES.id_evolucao` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_evolucoes_historicos_evolucoes`
- `id_pessoa_alteracao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_evolucoes_historicos_pessoas_alteracao`

**Índices**

- `idx_evolucoes_historicos_evolucao`: (id_evolucao)

### FUNCIONARIOS

Secretária e demais colaboradores (login).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_funcionario` **PK** | INT | não | auto_increment |  |
| `id_pessoa` **FK** | INT | não |  |  |
| `cargo` | VARCHAR(50) | não |  | ex.: SECRETÁRIA |
| `email_login` | VARCHAR(100) | não |  |  |
| `senha_hash` | VARCHAR(255) | não |  |  |
| `ultimo_acesso` | DATETIME | sim |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Chaves estrangeiras**

- `id_pessoa` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_funcionarios_pessoas`

**Unicidade**

- `uk_funcionarios_pessoa`: (id_pessoa)
- `uk_funcionarios_email_login`: (email_login)

**Regras (CHECK)**

- `chk_funcionarios_situacao`: `situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO')`

### GRUPOS

Grupos de alunos (só organização).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_grupo` **PK** | INT | não | auto_increment |  |
| `grupo` | VARCHAR(50) | não |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Unicidade**

- `uk_grupos_grupo`: (grupo)

**Regras (CHECK)**

- `chk_grupos_situacao`: `situacao IN ('ATIVO', 'INATIVO')`

### LOGS_AUDITORIA

Trilha de auditoria (LGPD), com o antes e o depois em JSON.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_log_auditoria` **PK** | INT | não | auto_increment |  |
| `id_pessoa` **FK** | INT | sim |  |  |
| `acao` | VARCHAR(20) | não |  |  |
| `tabela` | VARCHAR(50) | não |  |  |
| `id_registro` | INT | sim |  |  |
| `dado_anterior` | JSON | sim |  |  |
| `dado_posterior` | JSON | sim |  |  |
| `ip` | VARCHAR(45) | sim |  |  |
| `data_hora` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_pessoa` → `PESSOAS.id_pessoa` (ON DELETE SET NULL, ON UPDATE CASCADE) — `fk_logs_auditoria_pessoas`

**Índices**

- `idx_logs_auditoria_tabela_registro`: (tabela, id_registro)
- `idx_logs_auditoria_pessoa`: (id_pessoa)

### MATRICULAS

Aluno em um grupo num período; um grupo ATIVO por aluno por período.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_matricula` **PK** | INT | não | auto_increment |  |
| `id_grupo` **FK** | INT | não |  |  |
| `id_aluno` **FK** | INT | não |  |  |
| `id_periodo_letivo` **FK** | INT | não |  |  |
| `data_inicio` | DATE | não |  |  |
| `data_fim` | DATE | sim |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVA' |  |
| `aluno_ativo` | INT | sim | gerada: `CASE WHEN situacao = 'ATIVA' THEN id_aluno END` |  |

**Chaves estrangeiras**

- `id_grupo` → `GRUPOS.id_grupo` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_matriculas_grupos`
- `id_aluno` → `ALUNOS.id_aluno` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_matriculas_alunos`
- `id_periodo_letivo` → `PERIODOS_LETIVOS.id_periodo_letivo` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_matriculas_periodos_letivos`

**Unicidade**

- `uk_matriculas_um_grupo_ativo`: (aluno_ativo, id_periodo_letivo)

**Regras (CHECK)**

- `chk_matriculas_datas`: `data_fim IS NULL OR data_fim >= data_inicio`
- `chk_matriculas_situacao`: `situacao IN ('ATIVA', 'ENCERRADA', 'CANCELADA', 'TRANCADA')`

**Índices**

- `idx_matriculas_grupo`: (id_grupo)
- `idx_matriculas_aluno`: (id_aluno)
- `idx_matriculas_periodo_letivo`: (id_periodo_letivo)

### MODELOS_TEXTO

Textos-padrão que viram botões na tela da evolução.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_modelo_texto` **PK** | INT | não | auto_increment |  |
| `nome_botao` | VARCHAR(50) | não |  |  |
| `texto` | TEXT | não |  |  |
| `ordem` | INT | não | 0 |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |
| `id_pessoa_criacao` **FK** | INT | não |  |  |
| `data_hora_criacao` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_pessoa_criacao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_modelos_texto_pessoas_criacao`

**Unicidade**

- `uk_modelos_texto_nome_botao`: (nome_botao)

**Regras (CHECK)**

- `chk_modelos_texto_situacao`: `situacao IN ('ATIVO', 'INATIVO')`

### NOTIFICACOES

Quadro de avisos (geral ou para um perfil).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_notificacao` **PK** | INT | não | auto_increment |  |
| `tipo_evento` | VARCHAR(50) | não |  | ex.: PTD_CRIADO |
| `mensagem` | VARCHAR(255) | não |  |  |
| `tabela_ref` | VARCHAR(50) | sim |  | registro de origem (tabela + id) |
| `id_ref` | INT | sim |  |  |
| `id_perfil_destino` **FK** | INT | sim |  |  |
| `id_pessoa_autor` **FK** | INT | não |  |  |
| `data_hora` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_perfil_destino` → `PERFIS.id_perfil` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_notificacoes_perfis_destino`
- `id_pessoa_autor` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_notificacoes_pessoas_autor`

**Índices**

- `idx_notificacoes_data_hora`: (data_hora)

### NOTIFICACOES_LEITURAS

Quem já leu cada aviso.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_notificacao_leitura` **PK** | INT | não | auto_increment |  |
| `id_notificacao` **FK** | INT | não |  |  |
| `id_pessoa` **FK** | INT | não |  |  |
| `data_hora_leitura` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_notificacao` → `NOTIFICACOES.id_notificacao` (ON DELETE CASCADE, ON UPDATE CASCADE) — `fk_notificacoes_leituras_notificacoes`
- `id_pessoa` → `PESSOAS.id_pessoa` (ON DELETE CASCADE, ON UPDATE CASCADE) — `fk_notificacoes_leituras_pessoas`

**Unicidade**

- `uk_notificacoes_leituras_notificacao_pessoa`: (id_notificacao, id_pessoa)

**Índices**

- `idx_notificacoes_leituras_pessoa`: (id_pessoa)

### PACIENTES

Prontuário, local físico, CNS e situação clínica.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_paciente` **PK** | INT | não | auto_increment |  |
| `id_pessoa` **FK** | INT | não |  |  |
| `cod_prontuario` | VARCHAR(20) | não |  |  |
| `local_fisico_prontuario` | VARCHAR(200) | sim |  |  |
| `cns` | CHAR(15) | sim |  | Cartão Nacional de Saúde (opcional) |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Chaves estrangeiras**

- `id_pessoa` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_pacientes_pessoas`

**Unicidade**

- `uk_pacientes_pessoa`: (id_pessoa)
- `uk_pacientes_cod_prontuario`: (cod_prontuario)
- `uk_pacientes_cns`: (cns)

**Regras (CHECK)**

- `chk_pacientes_situacao`: `situacao IN ('ATIVO', 'INATIVO', 'ALTA', 'DESLIGADO', 'ARQUIVADO')`

### PACIENTES_ALUNOS

Aluno responsável pelo paciente, com histórico; um atual por paciente.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_paciente_aluno` **PK** | INT | não | auto_increment |  |
| `id_paciente` **FK** | INT | não |  |  |
| `id_aluno` **FK** | INT | não |  |  |
| `data_inicio` | DATE | não |  |  |
| `data_fim` | DATE | sim |  |  |
| `responsavel_atual` | TINYINT(1) | não | 1 |  |
| `motivo_alteracao` | VARCHAR(500) | sim |  | ex.: aluno formou |
| `id_pessoa_registro` **FK** | INT | não |  | usuário que registrou |
| `data_hora_registro` | DATETIME | não | CURRENT_TIMESTAMP |  |
| `paciente_atual` | INT | sim | gerada: `CASE WHEN responsavel_atual = 1 THEN id_paciente END` |  |

**Chaves estrangeiras**

- `id_paciente` → `PACIENTES.id_paciente` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_pacientes_alunos_pacientes`
- `id_aluno` → `ALUNOS.id_aluno` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_pacientes_alunos_alunos`
- `id_pessoa_registro` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_pacientes_alunos_pessoas_registro`

**Unicidade**

- `uk_pacientes_alunos_um_atual`: (paciente_atual)

**Regras (CHECK)**

- `chk_pacientes_alunos_datas`: `data_fim IS NULL OR data_fim >= data_inicio`
- `chk_pacientes_alunos_atual_sem_fim`: `responsavel_atual = 0 OR data_fim IS NULL`
- `chk_pacientes_alunos_anterior_com_fim`: `responsavel_atual <> 0 OR data_fim IS NOT NULL`

**Índices**

- `idx_pacientes_alunos_paciente`: (id_paciente)
- `idx_pacientes_alunos_aluno`: (id_aluno)

### PACIENTES_SITUACOES_HISTORICOS

Mudanças de situação do paciente, com motivo e quem fez.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_paciente_situacao_historico` **PK** | INT | não | auto_increment |  |
| `id_paciente` **FK** | INT | não |  |  |
| `situacao_anterior` | VARCHAR(20) | não |  |  |
| `situacao_nova` | VARCHAR(20) | não |  |  |
| `motivo` | VARCHAR(500) | não |  |  |
| `id_pessoa_registro` **FK** | INT | não |  |  |
| `data_hora` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_paciente` → `PACIENTES.id_paciente` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_pacientes_situacoes_historicos_pacientes`
- `id_pessoa_registro` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_pacientes_situacoes_historicos_pessoas_registro`

**Índices**

- `idx_pacientes_situacoes_historicos_paciente`: (id_paciente)

### PERFIS

Perfis de acesso: PROFESSOR, COORDENADOR, ALUNO, FUNCIONARIO.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_perfil` **PK** | INT | não | auto_increment |  |
| `codigo` | VARCHAR(20) | não |  |  |
| `descricao` | VARCHAR(100) | não |  |  |

**Unicidade**

- `uk_perfis_codigo`: (codigo)

### PERFIS_PERMISSOES

Permissões de cada perfil, com escopo TODOS/VINCULADOS. Sem linha = negado.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_perfil_permissao` **PK** | INT | não | auto_increment |  |
| `id_perfil` **FK** | INT | não |  |  |
| `id_permissao` **FK** | INT | não |  |  |
| `escopo` | VARCHAR(20) | não | 'TODOS' |  |
| `id_pessoa_alteracao` **FK** | INT | sim |  |  |
| `data_hora_alteracao` | DATETIME | não | CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |  |

**Chaves estrangeiras**

- `id_perfil` → `PERFIS.id_perfil` (ON DELETE CASCADE, ON UPDATE CASCADE) — `fk_perfis_permissoes_perfis`
- `id_permissao` → `PERMISSOES.id_permissao` (ON DELETE CASCADE, ON UPDATE CASCADE) — `fk_perfis_permissoes_permissoes`
- `id_pessoa_alteracao` → `PESSOAS.id_pessoa` (ON DELETE SET NULL, ON UPDATE CASCADE) — `fk_perfis_permissoes_pessoas_alteracao`

**Unicidade**

- `uk_perfis_permissoes_perfil_permissao`: (id_perfil, id_permissao)

**Regras (CHECK)**

- `chk_perfis_permissoes_escopo`: `escopo IN ('TODOS', 'VINCULADOS')`

**Índices**

- `idx_perfis_permissoes_permissao`: (id_permissao)

### PERIODOS_LETIVOS

Semestres (ex.: 2026/2).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_periodo_letivo` **PK** | INT | não | auto_increment |  |
| `periodo` | VARCHAR(20) | não |  | ex.: 2026/2 |
| `data_inicio` | DATE | não |  |  |
| `data_fim` | DATE | não |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Unicidade**

- `uk_periodos_letivos_periodo`: (periodo)

**Regras (CHECK)**

- `chk_periodos_letivos_datas`: `data_fim >= data_inicio`
- `chk_periodos_letivos_situacao`: `situacao IN ('ATIVO', 'ENCERRADO', 'CANCELADO')`

### PERMISSOES

Catálogo de ações com código fixo.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_permissao` **PK** | INT | não | auto_increment |  |
| `codigo` | VARCHAR(50) | não |  |  |
| `modulo` | VARCHAR(30) | não |  |  |
| `descricao` | VARCHAR(255) | não |  |  |
| `usa_escopo` | TINYINT(1) | não | 0 | 1 = ação sobre paciente (TODOS/VINCULADOS) |

**Unicidade**

- `uk_permissoes_codigo`: (codigo)

### PESSOAS

Dados comuns de todas as pessoas; `tipo_pessoa` define a única categoria.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_pessoa` **PK** | INT | não | auto_increment |  |
| `tipo_pessoa` | VARCHAR(20) | não |  |  |
| `nome_completo` | VARCHAR(100) | não |  |  |
| `cpf` | CHAR(11) | sim |  |  |
| `data_nascimento` | DATE | sim |  |  |
| `email` | VARCHAR(100) | sim |  | contato pessoal (não é login) |
| `telefone` | VARCHAR(20) | sim |  |  |
| `whatsapp` | VARCHAR(20) | sim |  |  |
| `data_hora_cadastro` | DATETIME | não | CURRENT_TIMESTAMP |  |

**Unicidade**

- `uk_pessoas_cpf_tipo_pessoa`: (cpf, tipo_pessoa)

**Regras (CHECK)**

- `chk_pessoas_cpf`: `cpf IS NULL OR CHAR_LENGTH(cpf) = 11`
- `chk_pessoas_tipo_pessoa`: `tipo_pessoa IN ('PROFESSOR', 'ALUNO', 'FUNCIONARIO', 'PACIENTE', 'RESPONSAVEL')`

### PROFESSORES

Professores (login). `coordenador = 1` soma o perfil COORDENADOR.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_professor` **PK** | INT | não | auto_increment |  |
| `id_pessoa` **FK** | INT | não |  |  |
| `registro_crfa` | VARCHAR(20) | sim |  |  |
| `coordenador` | TINYINT(1) | não | 0 |  |
| `email_login` | VARCHAR(100) | não |  |  |
| `senha_hash` | VARCHAR(255) | não |  |  |
| `ultimo_acesso` | DATETIME | sim |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Chaves estrangeiras**

- `id_pessoa` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_professores_pessoas`

**Unicidade**

- `uk_professores_pessoa`: (id_pessoa)
- `uk_professores_email_login`: (email_login)

**Regras (CHECK)**

- `chk_professores_situacao`: `situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO')`

### PTDS

Planejamento Terapêutico Diário (1 por atendimento), duas aprovações.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_ptd` **PK** | INT | não | auto_increment |  |
| `id_atendimento` **FK** | INT | não |  |  |
| `diagnostico_fonoaudiologico` | VARCHAR(500) | sim |  |  |
| `alteracao` | TEXT | sim |  |  |
| `objetivo_especifico` | TEXT | sim |  |  |
| `estrategia` | TEXT | sim |  |  |
| `resultado` | TEXT | sim |  | preenchido após o atendimento |
| `referencia` | TEXT | sim |  |  |
| `situacao` | VARCHAR(25) | não | 'RASCUNHO' |  |
| `id_pessoa_criacao` **FK** | INT | não |  |  |
| `data_hora_criacao` | DATETIME | não | CURRENT_TIMESTAMP |  |
| `id_pessoa_ultima_alteracao` **FK** | INT | sim |  |  |
| `data_hora_ultima_alteracao` | DATETIME | sim |  |  |
| `id_professor_aprovacao` **FK** | INT | sim |  |  |
| `data_hora_aprovacao` | DATETIME | sim |  |  |

**Chaves estrangeiras**

- `id_atendimento` → `ATENDIMENTOS.id_atendimento` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_ptds_atendimentos`
- `id_pessoa_criacao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_ptds_pessoas_criacao`
- `id_pessoa_ultima_alteracao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_ptds_pessoas_ultima_alteracao`
- `id_professor_aprovacao` → `PROFESSORES.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_ptds_professores_aprovacao`

**Unicidade**

- `uk_ptds_atendimento`: (id_atendimento)

**Regras (CHECK)**

- `chk_ptds_situacao`: `situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO', 'CONCLUIDO')`
- `chk_ptds_aprovacao`: ` (situacao IN ('APROVADO', 'CONCLUIDO') AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL) OR (situacao NOT IN ('APROVADO', 'CONCLUIDO') AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)`
- `chk_ptds_fases`: `(situacao <> 'APROVADO' OR resultado IS NULL) AND (situacao <> 'CONCLUIDO' OR resultado IS NOT NULL)`

**Índices**

- `idx_ptds_situacao`: (situacao)

### PTGS

Planejamento Terapêutico Geral (1 por paciente).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_ptg` **PK** | INT | não | auto_increment |  |
| `id_paciente` **FK** | INT | não |  |  |
| `data_avaliacao` | DATE | sim |  |  |
| `hipotese_diagnostica` | VARCHAR(500) | sim |  |  |
| `alteracao` | TEXT | sim |  |  |
| `objetivo_especifico` | TEXT | sim |  |  |
| `estrategia` | TEXT | sim |  |  |
| `situacao` | VARCHAR(25) | não | 'RASCUNHO' |  |
| `id_pessoa_criacao` **FK** | INT | não |  |  |
| `data_hora_criacao` | DATETIME | não | CURRENT_TIMESTAMP |  |
| `id_pessoa_ultima_alteracao` **FK** | INT | sim |  |  |
| `data_hora_ultima_alteracao` | DATETIME | sim |  |  |
| `id_professor_aprovacao` **FK** | INT | sim |  |  |
| `data_hora_aprovacao` | DATETIME | sim |  |  |

**Chaves estrangeiras**

- `id_paciente` → `PACIENTES.id_paciente` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_ptgs_pacientes`
- `id_pessoa_criacao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_ptgs_pessoas_criacao`
- `id_pessoa_ultima_alteracao` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE) — `fk_ptgs_pessoas_ultima_alteracao`
- `id_professor_aprovacao` → `PROFESSORES.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_ptgs_professores_aprovacao`

**Unicidade**

- `uk_ptgs_paciente`: (id_paciente)

**Regras (CHECK)**

- `chk_ptgs_situacao`: `situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')`
- `chk_ptgs_aprovacao`: ` (situacao = 'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL) OR (situacao <> 'APROVADO' AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)`

**Índices**

- `idx_ptgs_situacao`: (situacao)

### RESPONSAVEIS

Responsáveis por pacientes (nome, CPF e WhatsApp vêm de `PESSOAS`).

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_responsavel` **PK** | INT | não | auto_increment |  |
| `id_pessoa` **FK** | INT | não |  |  |
| `situacao` | VARCHAR(20) | não | 'ATIVO' |  |

**Chaves estrangeiras**

- `id_pessoa` → `PESSOAS.id_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT) — `fk_responsaveis_pessoas`

**Unicidade**

- `uk_responsaveis_pessoa`: (id_pessoa)

**Regras (CHECK)**

- `chk_responsaveis_situacao`: `situacao IN ('ATIVO', 'INATIVO')`

### RESPONSAVEIS_PACIENTES

Responsável ↔ paciente (N:N), com grau de parentesco.

| Coluna | Tipo | Nulo | Padrão / extra | Observação |
|---|---|---|---|---|
| `id_responsavel_paciente` **PK** | INT | não | auto_increment |  |
| `id_responsavel` **FK** | INT | não |  |  |
| `id_paciente` **FK** | INT | não |  |  |
| `grau_parentesco` | VARCHAR(50) | sim |  |  |
| `observacao` | VARCHAR(500) | sim |  |  |

**Chaves estrangeiras**

- `id_responsavel` → `RESPONSAVEIS.id_responsavel` (ON DELETE CASCADE, ON UPDATE CASCADE) — `fk_responsaveis_pacientes_responsaveis`
- `id_paciente` → `PACIENTES.id_paciente` (ON DELETE CASCADE, ON UPDATE CASCADE) — `fk_responsaveis_pacientes_pacientes`

**Unicidade**

- `uk_responsaveis_pacientes_responsavel_paciente`: (id_responsavel, id_paciente)

**Índices**

- `idx_responsaveis_pacientes_paciente`: (id_paciente)
