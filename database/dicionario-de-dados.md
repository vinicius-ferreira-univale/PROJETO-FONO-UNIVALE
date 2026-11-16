# Dicionário de dados

> ⚠️ **Descreve o modelo v8.** O schema atual é a **v9** (`01_schema.sql`: tabelas em MAIÚSCULAS, `GRUPOS`, `MATRICULAS`,
> `PERIODOS_LETIVOS`, FKs por ALTER TABLE). Sincronização na etapa **1.2** do [roadmap](../docs/roadmap.md) ([B-01](../docs/backlog.md)).
> Em caso de divergência, vale o `01_schema.sql`.

Diagrama: [der.png](der.png) (fonte Mermaid em [der.mmd](der.mmd)) · Script: [01_schema.sql](01_schema.sql) — fonte da verdade.
Regras de cada tabela por assunto: [docs/modulos/](../docs/modulos/). Índice geral: [docs/SPEC.md](../docs/SPEC.md).

## Visão por grupos

### Pessoas e acesso
| Tabela | Para que serve |
|---|---|
| `pessoas` | Dados comuns de todas as pessoas. `tipo_pessoa` define a única categoria da pessoa. |
| `professores`, `alunos`, `funcionarios` | Categorias que usam o sistema: têm `email_login`, `senha_hash`, `ultimo_acesso` e situação (ATIVO/INATIVO/BLOQUEADO). |
| `pacientes` | Categoria paciente: prontuário, local físico, CNS e situação clínica. |
| `responsaveis` | Categoria responsável (nome, CPF e WhatsApp vêm de `pessoas`). |
| `responsaveis_pacientes` | N:N responsável ↔ paciente, com grau de parentesco. |
| `perfis`, `permissoes`, `perfis_permissoes` | Permissões configuráveis por perfil, com escopo TODOS/VINCULADOS. |
| view `vw_logins` | Junta os três tipos de login, com o perfil de cada um. |
| view `vw_permissoes_pessoa` | Permissões efetivas de cada pessoa ativa (perfil + COORDENADOR). |
| view `vw_acesso_aluno_paciente` | Pacientes que cada aluno pode ver. |

### Acadêmico
| Tabela | Para que serve |
|---|---|
| `periodo_letivo` | Semestres (ex.: 2026/2). |
| `grupo` | Grupos de alunos (organização). |
| `matricula` | Aluno em um grupo num período; um grupo ATIVO por aluno por período (coluna gerada `aluno_ativo`). |

### Pacientes e atendimentos
| Tabela | Para que serve |
|---|---|
| `pacientes_alunos` | Aluno responsável pelo paciente, com histórico; um atual por paciente (coluna gerada `paciente_atual`). |
| `pacientes_situacoes_historico` | Mudanças de situação do paciente (alta, desligamento…), com motivo e quem fez. |
| `clinicas` | Áreas de atendimento ("exames"). |
| `atendimentos` | A consulta: paciente, data/hora agendada e real, situação, falta justificada, quem registrou a falta ou o cancelamento. |
| `atendimentos_clinicas` | Clínicas envolvidas no atendimento (N:N). |
| `atendimentos_participantes` | Equipe: aluno **ou** professor, tipo de participação e se escreveu a evolução; um SUPERVISIONOU por atendimento (coluna gerada `responsavel_unico`). |

### Documentos clínicos
| Tabela | Para que serve |
|---|---|
| `evolucoes` | Evolução do atendimento (1:1), com fluxo de aprovação. |
| `evolucoes_historico` | Versões anteriores do texto da evolução. |
| `modelos_texto` | Textos-padrão que viram botões na tela da evolução. |
| `ptds` | Planejamento Terapêutico Diário (1 por atendimento), duas aprovações. |
| `ptgs` | Planejamento Terapêutico Geral (1 por paciente). |
| `anamneses` | Os 4 formulários de anamnese/triagem; respostas em JSON e versão do formulário. |

Todos os documentos clínicos têm as mesmas colunas de controle: `situacao`, `id_pessoa_criacao`, `data_hora_criacao`, `id_pessoa_ultima_alteracao`, `data_hora_ultima_alteracao`, `id_professor_aprovacao`, `data_hora_aprovacao`.

### Sistema
| Tabela | Para que serve |
|---|---|
| `configuracoes` | Chave/valor (ex.: `drive_pasta_raiz_id`). |
| `atendimentos_pastas_drive` | Pasta do Drive de cada atendimento, com a sequência por paciente. |
| `notificacoes`, `notificacoes_leituras` | Quadro de avisos (geral ou por perfil) e quem já leu. |
| `logs_auditoria` | Trilha de auditoria (INSERT/UPDATE/DELETE/LOGIN/VIEW), com o antes e o depois em JSON. |

## Convenções do modelo

- Nomes em português, `snake_case`; tabelas no plural; PK `id_<entidade>` com AUTO_INCREMENT.
- `situacao` em VARCHAR com CHECK, em vez de ENUM (mais fácil de evoluir).
- Datas e horas em `DATETIME` (horário de Brasília, gravado pela API).
- Exclusões de dados clínicos bloqueadas com `ON DELETE RESTRICT`.
- Onde o MySQL proíbe `ON UPDATE CASCADE` (colunas usadas em CHECK ou em coluna gerada), a FK usa `RESTRICT`. As PKs são substitutas e não mudam, então não há perda prática.
- Regras "no máximo um X por Y" usam **coluna gerada + UNIQUE**: a coluna vale NULL quando a regra não se aplica, e o UNIQUE aceita vários NULL.

## Dicionário de dados

> Gerado automaticamente do banco (MariaDB). Os tipos aparecem no formato da engine, ex. `int(11)`.

### `alunos`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_aluno` | int(11) | não | PRI | auto_increment |
| `id_pessoa` | int(11) | não | UNI |  |
| `tipo_pessoa` | varchar(20) | não |  | 'ALUNO' |
| `ra` | varchar(30) | não | UNI |  |
| `email_login` | varchar(100) | não | UNI |  |
| `senha_hash` | varchar(255) | não |  |  |
| `ultimo_acesso` | datetime | sim |  |  |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Chaves estrangeiras**

- `id_pessoa,tipo_pessoa` → `pessoas.id_pessoa,tipo_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_alunos_login`: (email_login)
- `uk_alunos_pessoa`: (id_pessoa)
- `uk_alunos_ra`: (ra)

**Regras (CHECK)**

- `chk_alunos_situacao`: `situacao in ('ATIVO','INATIVO','BLOQUEADO')`
- `chk_alunos_tipo`: `tipo_pessoa = 'ALUNO'`

### `anamneses`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_anamnese` | int(11) | não | PRI | auto_increment |
| `id_paciente` | int(11) | não | MUL |  |
| `id_atendimento` | int(11) | sim | MUL |  |
| `tipo_formulario` | varchar(40) | não | MUL |  |
| `versao_formulario` | varchar(10) | não |  |  |
| `data_avaliacao` | date | não |  |  |
| `queixa_principal` | text | sim |  |  |
| `encaminhado_por` | varchar(255) | sim |  |  |
| `respostas` | longtext | não |  |  |
| `situacao` | varchar(25) | não | MUL | 'RASCUNHO' |
| `id_pessoa_criacao` | int(11) | não | MUL |  |
| `data_hora_criacao` | datetime | não |  | CURRENT_TIMESTAMP |
| `id_pessoa_ultima_alteracao` | int(11) | sim | MUL |  |
| `data_hora_ultima_alteracao` | datetime | sim |  |  |
| `id_professor_aprovacao` | int(11) | sim | MUL |  |
| `data_hora_aprovacao` | datetime | sim |  |  |

**Chaves estrangeiras**

- `id_atendimento` → `atendimentos.id_atendimento` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_paciente` → `pacientes.id_paciente` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_ultima_alteracao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_criacao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_professor_aprovacao` → `professores.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Regras (CHECK)**

- `chk_anamneses_aprovacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO') or id_professor_aprovacao is not null and data_hora_aprovacao is not null`
- `chk_anamneses_json`: `json_valid(respostas)`
- `chk_anamneses_situacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO','APROVADO')`
- `chk_anamneses_tipo`: `tipo_formulario in ('TRIAGEM_INFANTIL_MO','TRIAGEM_ADULTO','ANAMNESE_VOCAL','ANAMNESE_LINGUAGEM_INFANTIL')`
- `respostas`: `json_valid(respostas)`

### `atendimentos`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_atendimento` | int(11) | não | PRI | auto_increment |
| `id_paciente` | int(11) | não | MUL |  |
| `data_hora_agendada` | datetime | não | MUL |  |
| `data_hora_atendimento` | datetime | sim |  |  |
| `situacao` | varchar(20) | não |  | 'AGENDADO' |
| `falta_justificada` | tinyint(1) | sim |  |  |
| `justificativa_situacao` | varchar(500) | sim |  |  |
| `id_pessoa_situacao` | int(11) | sim | MUL |  |
| `data_hora_situacao` | datetime | sim |  |  |

**Chaves estrangeiras**

- `id_paciente` → `pacientes.id_paciente` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_situacao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)

**Unicidade**

- `uk_atendimentos_id_paciente`: (id_atendimento,id_paciente)

**Regras (CHECK)**

- `chk_atendimentos_falta`: `situacao = 'FALTOU' = (falta_justificada is not null)`
- `chk_atendimentos_situacao`: `situacao in ('AGENDADO','REALIZADO','CANCELADO','FALTOU','REMARCADO')`

### `atendimentos_clinicas`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_atendimento_clinica` | int(11) | não | PRI | auto_increment |
| `id_clinica` | int(11) | não | MUL |  |
| `id_atendimento` | int(11) | não | MUL |  |
| `observacoes` | varchar(500) | sim |  |  |

**Chaves estrangeiras**

- `id_atendimento` → `atendimentos.id_atendimento` (ON DELETE CASCADE, ON UPDATE CASCADE)
- `id_clinica` → `clinicas.id_clinica` (ON DELETE RESTRICT, ON UPDATE CASCADE)

**Unicidade**

- `uk_atendimentos_clinicas`: (id_atendimento,id_clinica)

### `atendimentos_participantes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_participante` | int(11) | não | PRI | auto_increment |
| `id_atendimento` | int(11) | não | MUL |  |
| `id_aluno` | int(11) | sim | MUL |  |
| `id_professor` | int(11) | sim | MUL |  |
| `tipo_participacao` | varchar(20) | não |  |  |
| `autor_evolucao` | tinyint(1) | não |  | 0 |
| `observacoes` | varchar(255) | sim |  |  |
| `responsavel_unico` | int(11) | sim | UNI | GERADA (STORED) |

**Chaves estrangeiras**

- `id_aluno` → `alunos.id_aluno` (ON DELETE RESTRICT, ON UPDATE RESTRICT)
- `id_atendimento` → `atendimentos.id_atendimento` (ON DELETE RESTRICT, ON UPDATE RESTRICT)
- `id_professor` → `professores.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_atend_part_aluno`: (id_atendimento,id_aluno)
- `uk_atend_part_professor`: (id_atendimento,id_professor)
- `uk_atend_part_um_responsavel`: (responsavel_unico)

**Regras (CHECK)**

- `chk_atend_part_supervisao`: `tipo_participacao <> 'SUPERVISIONOU' or id_professor is not null`
- `chk_atend_part_tipo`: `tipo_participacao in ('EXECUTOU','ACOMPANHOU','SUPERVISIONOU')`
- `chk_atend_part_xor`: `id_aluno is null <> (id_professor is null)`

### `atendimentos_pastas_drive`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_pasta_drive` | int(11) | não | PRI | auto_increment |
| `id_atendimento` | int(11) | não | UNI |  |
| `id_paciente` | int(11) | não | MUL |  |
| `sequencia` | int(11) | não |  |  |
| `drive_folder_id` | varchar(100) | não | UNI |  |
| `drive_folder_url` | varchar(500) | não |  |  |
| `nome_pasta` | varchar(255) | não |  |  |
| `id_pessoa_criacao` | int(11) | não | MUL |  |
| `data_hora_criacao` | datetime | não |  | CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_atendimento,id_paciente` → `atendimentos.id_atendimento,id_paciente` (ON DELETE RESTRICT, ON UPDATE RESTRICT)
- `id_pessoa_criacao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)

**Unicidade**

- `uk_pastas_drive_atendimento`: (id_atendimento)
- `uk_pastas_drive_folder`: (drive_folder_id)
- `uk_pastas_drive_sequencia`: (id_paciente,sequencia)

### `clinicas`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_clinica` | int(11) | não | PRI | auto_increment |
| `clinica` | varchar(50) | não | UNI |  |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Unicidade**

- `uk_clinicas_clinica`: (clinica)

**Regras (CHECK)**

- `chk_clinicas_situacao`: `situacao in ('ATIVO','INATIVO')`

### `configuracoes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `chave` | varchar(100) | não | PRI |  |
| `valor` | varchar(1000) | não |  |  |
| `descricao` | varchar(255) | sim |  |  |
| `id_pessoa_alteracao` | int(11) | sim | MUL |  |
| `data_hora_alteracao` | datetime | não |  | CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_pessoa_alteracao` → `pessoas.id_pessoa` (ON DELETE SET NULL, ON UPDATE CASCADE)

### `evolucoes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_evolucao` | int(11) | não | PRI | auto_increment |
| `id_atendimento` | int(11) | não | UNI |  |
| `texto` | text | não |  |  |
| `situacao` | varchar(25) | não | MUL | 'RASCUNHO' |
| `id_pessoa_criacao` | int(11) | não | MUL |  |
| `data_hora_criacao` | datetime | não |  | CURRENT_TIMESTAMP |
| `id_pessoa_ultima_alteracao` | int(11) | sim | MUL |  |
| `data_hora_ultima_alteracao` | datetime | sim |  |  |
| `id_professor_aprovacao` | int(11) | sim | MUL |  |
| `data_hora_aprovacao` | datetime | sim |  |  |

**Chaves estrangeiras**

- `id_atendimento` → `atendimentos.id_atendimento` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_ultima_alteracao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_criacao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_professor_aprovacao` → `professores.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_evolucoes_atendimento`: (id_atendimento)

**Regras (CHECK)**

- `chk_evolucoes_aprovacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO') or id_professor_aprovacao is not null and data_hora_aprovacao is not null`
- `chk_evolucoes_situacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO','APROVADO')`

### `evolucoes_historico`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_evolucao_historico` | int(11) | não | PRI | auto_increment |
| `id_evolucao` | int(11) | não | MUL |  |
| `texto_anterior` | text | não |  |  |
| `id_pessoa_alteracao` | int(11) | não | MUL |  |
| `data_hora_alteracao` | datetime | não |  | CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_evolucao` → `evolucoes.id_evolucao` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_alteracao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)

### `funcionarios`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_funcionario` | int(11) | não | PRI | auto_increment |
| `id_pessoa` | int(11) | não | UNI |  |
| `tipo_pessoa` | varchar(20) | não |  | 'FUNCIONARIO' |
| `cargo` | varchar(50) | não |  |  |
| `email_login` | varchar(100) | não | UNI |  |
| `senha_hash` | varchar(255) | não |  |  |
| `ultimo_acesso` | datetime | sim |  |  |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Chaves estrangeiras**

- `id_pessoa,tipo_pessoa` → `pessoas.id_pessoa,tipo_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_funcionarios_login`: (email_login)
- `uk_funcionarios_pessoa`: (id_pessoa)

**Regras (CHECK)**

- `chk_funcionarios_situacao`: `situacao in ('ATIVO','INATIVO','BLOQUEADO')`
- `chk_funcionarios_tipo`: `tipo_pessoa = 'FUNCIONARIO'`

### `grupo`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_grupo` | int(11) | não | PRI | auto_increment |
| `grupo` | varchar(50) | não | UNI |  |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Unicidade**

- `uk_grupo_nome`: (grupo)

**Regras (CHECK)**

- `chk_grupo_situacao`: `situacao in ('ATIVO','INATIVO')`

### `logs_auditoria`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_log` | bigint(20) | não | PRI | auto_increment |
| `id_pessoa` | int(11) | sim | MUL |  |
| `acao` | varchar(20) | não |  |  |
| `tabela` | varchar(50) | não | MUL |  |
| `id_registro` | int(11) | sim |  |  |
| `dados_antes` | longtext | sim |  |  |
| `dados_depois` | longtext | sim |  |  |
| `ip` | varchar(45) | sim |  |  |
| `data_hora` | datetime | não |  | CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_pessoa` → `pessoas.id_pessoa` (ON DELETE SET NULL, ON UPDATE CASCADE)

**Regras (CHECK)**

- `dados_antes`: `json_valid(dados_antes)`
- `dados_depois`: `json_valid(dados_depois)`

### `matricula`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_matricula` | int(11) | não | PRI | auto_increment |
| `id_grupo` | int(11) | não | MUL |  |
| `id_aluno` | int(11) | não | MUL |  |
| `id_periodo_letivo` | int(11) | não | MUL |  |
| `data_matricula_inicio` | date | não |  |  |
| `data_matricula_final` | date | sim |  |  |
| `situacao` | varchar(20) | não |  | 'ATIVA' |
| `aluno_ativo` | int(11) | sim | MUL | GERADA (STORED) |

**Chaves estrangeiras**

- `id_aluno` → `alunos.id_aluno` (ON DELETE RESTRICT, ON UPDATE RESTRICT)
- `id_grupo` → `grupo.id_grupo` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_periodo_letivo` → `periodo_letivo.id_periodo_letivo` (ON DELETE RESTRICT, ON UPDATE CASCADE)

**Unicidade**

- `uk_matricula_um_grupo_ativo`: (aluno_ativo,id_periodo_letivo)

**Regras (CHECK)**

- `chk_matricula_datas`: `data_matricula_final is null or data_matricula_final >= data_matricula_inicio`
- `chk_matricula_situacao`: `situacao in ('ATIVA','ENCERRADA','CANCELADA','TRANCADA')`

### `modelos_texto`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_modelo` | int(11) | não | PRI | auto_increment |
| `nome_botao` | varchar(50) | não | UNI |  |
| `texto` | text | não |  |  |
| `ordem` | int(11) | não |  | 0 |
| `situacao` | varchar(20) | não |  | 'ATIVO' |
| `id_pessoa_criacao` | int(11) | não | MUL |  |
| `data_criacao` | datetime | não |  | CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_pessoa_criacao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)

**Unicidade**

- `uk_modelos_texto_botao`: (nome_botao)

**Regras (CHECK)**

- `chk_modelos_texto_situacao`: `situacao in ('ATIVO','INATIVO')`

### `notificacoes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_notificacao` | int(11) | não | PRI | auto_increment |
| `tipo_evento` | varchar(50) | não |  |  |
| `mensagem` | varchar(255) | não |  |  |
| `tabela_ref` | varchar(50) | sim |  |  |
| `perfil_destino` | varchar(20) | sim |  |  |
| `id_ref` | int(11) | sim |  |  |
| `id_pessoa_autor` | int(11) | não | MUL |  |
| `data_hora` | datetime | não | MUL | CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_pessoa_autor` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)

**Regras (CHECK)**

- `chk_notificacoes_perfil`: `perfil_destino is null or perfil_destino in ('PROFESSOR','ALUNO','FUNCIONARIO')`

### `notificacoes_leituras`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_notificacao` | int(11) | não | PRI |  |
| `id_pessoa` | int(11) | não | PRI |  |
| `data_hora_leitura` | datetime | não |  | CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_notificacao` → `notificacoes.id_notificacao` (ON DELETE CASCADE, ON UPDATE CASCADE)
- `id_pessoa` → `pessoas.id_pessoa` (ON DELETE CASCADE, ON UPDATE CASCADE)

### `pacientes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_paciente` | int(11) | não | PRI | auto_increment |
| `id_pessoa` | int(11) | não | UNI |  |
| `tipo_pessoa` | varchar(20) | não |  | 'PACIENTE' |
| `cod_prontuario` | varchar(20) | não | UNI |  |
| `local_fisico_prontuario` | varchar(200) | sim |  |  |
| `cns` | char(15) | sim | UNI |  |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Chaves estrangeiras**

- `id_pessoa,tipo_pessoa` → `pessoas.id_pessoa,tipo_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_pacientes_cns`: (cns)
- `uk_pacientes_pessoa`: (id_pessoa)
- `uk_pacientes_prontuario`: (cod_prontuario)

**Regras (CHECK)**

- `chk_pacientes_situacao`: `situacao in ('ATIVO','INATIVO','ALTA','DESLIGADO','ARQUIVADO')`
- `chk_pacientes_tipo`: `tipo_pessoa = 'PACIENTE'`

### `pacientes_alunos`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_paciente_aluno` | int(11) | não | PRI | auto_increment |
| `id_paciente` | int(11) | não | MUL |  |
| `id_aluno` | int(11) | não | MUL |  |
| `data_inicio` | date | não |  |  |
| `data_fim` | date | sim |  |  |
| `responsavel_atual` | tinyint(1) | não |  | 1 |
| `motivo_alteracao` | varchar(255) | sim |  |  |
| `id_pessoa_registro` | int(11) | não | MUL |  |
| `data_registro` | datetime | não |  | CURRENT_TIMESTAMP |
| `paciente_atual` | int(11) | sim | UNI | GERADA (STORED) |

**Chaves estrangeiras**

- `id_aluno` → `alunos.id_aluno` (ON DELETE RESTRICT, ON UPDATE RESTRICT)
- `id_paciente` → `pacientes.id_paciente` (ON DELETE RESTRICT, ON UPDATE RESTRICT)
- `id_pessoa_registro` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_pacientes_alunos_um_atual`: (paciente_atual)

**Regras (CHECK)**

- `chk_pac_alu_atual_sem_fim`: `responsavel_atual = 0 or data_fim is null`
- `chk_pac_alu_datas`: `data_fim is null or data_fim >= data_inicio`

### `pacientes_situacoes_historico`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_historico` | int(11) | não | PRI | auto_increment |
| `id_paciente` | int(11) | não | MUL |  |
| `situacao_anterior` | varchar(20) | não |  |  |
| `situacao_nova` | varchar(20) | não |  |  |
| `motivo` | varchar(500) | não |  |  |
| `id_pessoa_registro` | int(11) | não | MUL |  |
| `data_hora` | datetime | não |  | CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `id_paciente` → `pacientes.id_paciente` (ON DELETE CASCADE, ON UPDATE CASCADE)
- `id_pessoa_registro` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)

### `perfis`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `codigo` | varchar(20) | não | PRI |  |
| `descricao` | varchar(100) | não |  |  |

### `perfis_permissoes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `perfil` | varchar(20) | não | PRI |  |
| `codigo_permissao` | varchar(50) | não | PRI |  |
| `escopo` | varchar(20) | não |  | 'TODOS' |
| `id_pessoa_alteracao` | int(11) | sim | MUL |  |
| `data_hora_alteracao` | datetime | não |  | CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

**Chaves estrangeiras**

- `perfil` → `perfis.codigo` (ON DELETE CASCADE, ON UPDATE CASCADE)
- `codigo_permissao` → `permissoes.codigo` (ON DELETE CASCADE, ON UPDATE CASCADE)
- `id_pessoa_alteracao` → `pessoas.id_pessoa` (ON DELETE SET NULL, ON UPDATE CASCADE)

**Regras (CHECK)**

- `chk_perf_perm_escopo`: `escopo in ('TODOS','VINCULADOS')`

### `periodo_letivo`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_periodo_letivo` | int(11) | não | PRI | auto_increment |
| `periodo` | varchar(20) | não | UNI |  |
| `data_inicial` | date | não |  |  |
| `data_final` | date | não |  |  |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Unicidade**

- `uk_periodo_letivo_periodo`: (periodo)

**Regras (CHECK)**

- `chk_periodo_letivo_datas`: `data_final >= data_inicial`
- `chk_periodo_letivo_situacao`: `situacao in ('ATIVO','ENCERRADO','CANCELADO')`

### `permissoes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `codigo` | varchar(50) | não | PRI |  |
| `modulo` | varchar(30) | não |  |  |
| `descricao` | varchar(255) | não |  |  |
| `usa_escopo` | tinyint(1) | não |  | 0 |

### `pessoas`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_pessoa` | int(11) | não | PRI | auto_increment |
| `tipo_pessoa` | varchar(20) | não |  |  |
| `nome_completo` | varchar(100) | não |  |  |
| `cpf` | char(11) | sim | MUL |  |
| `data_nascimento` | date | sim |  |  |
| `email` | varchar(100) | sim |  |  |
| `telefone` | varchar(20) | sim |  |  |
| `whatsapp` | varchar(20) | sim |  |  |
| `data_cadastro` | datetime | não |  | CURRENT_TIMESTAMP |

**Unicidade**

- `uk_pessoas_cpf_tipo`: (cpf,tipo_pessoa)
- `uk_pessoas_id_tipo`: (id_pessoa,tipo_pessoa)

**Regras (CHECK)**

- `chk_pessoas_cpf`: `cpf is null or char_length(cpf) = 11`
- `chk_pessoas_tipo`: `tipo_pessoa in ('PROFESSOR','ALUNO','FUNCIONARIO','PACIENTE','RESPONSAVEL')`

### `professores`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_professor` | int(11) | não | PRI | auto_increment |
| `id_pessoa` | int(11) | não | UNI |  |
| `tipo_pessoa` | varchar(20) | não |  | 'PROFESSOR' |
| `registro_crfa` | varchar(20) | sim |  |  |
| `coordenador` | tinyint(1) | não |  | 0 |
| `email_login` | varchar(100) | não | UNI |  |
| `senha_hash` | varchar(255) | não |  |  |
| `ultimo_acesso` | datetime | sim |  |  |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Chaves estrangeiras**

- `id_pessoa,tipo_pessoa` → `pessoas.id_pessoa,tipo_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_professores_login`: (email_login)
- `uk_professores_pessoa`: (id_pessoa)

**Regras (CHECK)**

- `chk_professores_situacao`: `situacao in ('ATIVO','INATIVO','BLOQUEADO')`
- `chk_professores_tipo`: `tipo_pessoa = 'PROFESSOR'`

### `ptds`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_ptd` | int(11) | não | PRI | auto_increment |
| `id_atendimento` | int(11) | não | UNI |  |
| `diagnostico_fonoaudiologico` | varchar(500) | sim |  |  |
| `alteracoes` | text | sim |  |  |
| `objetivos_especificos` | text | sim |  |  |
| `estrategias` | text | sim |  |  |
| `resultado` | text | sim |  |  |
| `referencias` | text | sim |  |  |
| `situacao` | varchar(25) | não | MUL | 'RASCUNHO' |
| `id_pessoa_criacao` | int(11) | não | MUL |  |
| `data_hora_criacao` | datetime | não |  | CURRENT_TIMESTAMP |
| `id_pessoa_ultima_alteracao` | int(11) | sim | MUL |  |
| `data_hora_ultima_alteracao` | datetime | sim |  |  |
| `id_professor_aprovacao` | int(11) | sim | MUL |  |
| `data_hora_aprovacao` | datetime | sim |  |  |

**Chaves estrangeiras**

- `id_atendimento` → `atendimentos.id_atendimento` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_ultima_alteracao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_criacao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_professor_aprovacao` → `professores.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_ptds_atendimento`: (id_atendimento)

**Regras (CHECK)**

- `chk_ptds_aprovacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO') or id_professor_aprovacao is not null and data_hora_aprovacao is not null`
- `chk_ptds_fases`: `(situacao <> 'APROVADO' or resultado is null) and (situacao <> 'CONCLUIDO' or resultado is not null)`
- `chk_ptds_situacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO','APROVADO','CONCLUIDO')`

### `ptgs`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_ptg` | int(11) | não | PRI | auto_increment |
| `id_paciente` | int(11) | não | UNI |  |
| `data_avaliacao` | date | sim |  |  |
| `hipotese_diagnostica` | varchar(500) | sim |  |  |
| `alteracoes` | text | sim |  |  |
| `objetivos_especificos` | text | sim |  |  |
| `estrategias` | text | sim |  |  |
| `situacao` | varchar(25) | não | MUL | 'RASCUNHO' |
| `id_pessoa_criacao` | int(11) | não | MUL |  |
| `data_hora_criacao` | datetime | não |  | CURRENT_TIMESTAMP |
| `id_pessoa_ultima_alteracao` | int(11) | sim | MUL |  |
| `data_hora_ultima_alteracao` | datetime | sim |  |  |
| `id_professor_aprovacao` | int(11) | sim | MUL |  |
| `data_hora_aprovacao` | datetime | sim |  |  |

**Chaves estrangeiras**

- `id_paciente` → `pacientes.id_paciente` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_ultima_alteracao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_pessoa_criacao` → `pessoas.id_pessoa` (ON DELETE RESTRICT, ON UPDATE CASCADE)
- `id_professor_aprovacao` → `professores.id_professor` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_ptgs_paciente`: (id_paciente)

**Regras (CHECK)**

- `chk_ptgs_aprovacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO') or id_professor_aprovacao is not null and data_hora_aprovacao is not null`
- `chk_ptgs_situacao`: `situacao in ('RASCUNHO','AGUARDANDO_APROVACAO','APROVADO')`

### `responsaveis`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_responsavel` | int(11) | não | PRI | auto_increment |
| `id_pessoa` | int(11) | não | UNI |  |
| `tipo_pessoa` | varchar(20) | não |  | 'RESPONSAVEL' |
| `situacao` | varchar(20) | não |  | 'ATIVO' |

**Chaves estrangeiras**

- `id_pessoa,tipo_pessoa` → `pessoas.id_pessoa,tipo_pessoa` (ON DELETE RESTRICT, ON UPDATE RESTRICT)

**Unicidade**

- `uk_responsaveis_pessoa`: (id_pessoa)

**Regras (CHECK)**

- `chk_responsaveis_situacao`: `situacao in ('ATIVO','INATIVO')`
- `chk_responsaveis_tipo`: `tipo_pessoa = 'RESPONSAVEL'`

### `responsaveis_pacientes`

| Coluna | Tipo | Nulo | Chave | Padrão / extra |
|---|---|---|---|---|
| `id_responsavel_paciente` | int(11) | não | PRI | auto_increment |
| `id_responsavel` | int(11) | não | MUL |  |
| `id_paciente` | int(11) | não | MUL |  |
| `grau_parentesco` | varchar(50) | sim |  |  |
| `observacoes` | varchar(255) | sim |  |  |

**Chaves estrangeiras**

- `id_paciente` → `pacientes.id_paciente` (ON DELETE CASCADE, ON UPDATE CASCADE)
- `id_responsavel` → `responsaveis.id_responsavel` (ON DELETE CASCADE, ON UPDATE CASCADE)

**Unicidade**

- `uk_responsaveis_pacientes`: (id_responsavel,id_paciente)

### Views

- `vw_acesso_aluno_paciente`
- `vw_logins`
- `vw_permissoes_pessoa`
