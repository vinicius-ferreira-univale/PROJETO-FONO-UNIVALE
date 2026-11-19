-- =====================================================================
-- APP FONO — BANCO COMPLETO (instalação do zero)
-- Gerado em 19/11/2026 por database/gerar_instalacao.py — NÃO editar à mão.
--
-- Conteúdo, nesta ordem:
--   01_schema.sql (tabelas, relacionamentos, views, perfis e permissões)
--   001_permissoes_cadastros_avisos.sql
--   002_permissoes_secretaria_alunos.sql
--   003_exames_clinicas.sql
--   004_permissao_equipe_ver.sql
--   005_crud_cadastros_professor_secretaria.sql
--   006_prontuario_opcional_instagram_anamnese_inativa.sql
--   007_ra_aluno_opcional.sql
--   008_professor_agenda_e_falta.sql
--   009_perfil_tecnico_configuracoes_cifradas.sql
--
-- Executar SOMENTE em servidor sem o banco clinica_fonoaudiologia (ou depois de apagá-lo:
--   DROP DATABASE clinica_fonoaudiologia;  — apaga TODOS os dados).
-- Requer MySQL 8.0.19+. No MySQL Workbench: abrir o arquivo e executar tudo (raio sem cursor).
-- Depois, para a apresentação: 02_dados_apresentacao.sql.
-- =====================================================================


-- #####################################################################
-- 01_schema.sql
-- #####################################################################

-- =====================================================================
-- APP FONO — Clínica-Escola de Fonoaudiologia UNIVALE
-- Schema do banco de dados (MySQL 8.0.16+, InnoDB, utf8mb4).
--
-- Executar SOMENTE em banco novo/vazio. Não executar sobre produção:
-- mudanças depois da criação viram arquivos em database/migrations/.
--
-- Padrão de nomes: tabelas no plural em MAIÚSCULAS; atributos no
-- singular; PK simples id_<tabela no singular>; sem chaves compostas;
-- FK com o nome da PK referenciada; palavras separadas por "_";
-- FKs declaradas na seção 2 (ALTER TABLE).
--
-- A API é responsável por: autorização, transições de estado,
-- registros históricos, validação dos formulários e as regras
-- marcadas como "API" em docs/modulos/. Pontos em aberto:
-- docs/pendencias.md.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS clinica_fonoaudiologia
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;   -- padrão do MySQL 8 (igual ao da conexão)
USE clinica_fonoaudiologia;

-- =====================================================================
-- 1. TABELAS
-- =====================================================================

-- ---------------------------------------------------------------------
-- Pessoas: dados comuns + uma única categoria por pessoa (RN01).
-- O subtipo correspondente ao tipo_pessoa é garantido pela API.
-- ---------------------------------------------------------------------
CREATE TABLE PESSOAS (
  id_pessoa          INT          AUTO_INCREMENT PRIMARY KEY,
  tipo_pessoa        VARCHAR(20)  NOT NULL,
  nome_completo      VARCHAR(100) NOT NULL,
  cpf                CHAR(11)     NULL,
  data_nascimento    DATE         NULL,
  email              VARCHAR(100) NULL,      -- contato pessoal (não é login)
  telefone           VARCHAR(20)  NULL,
  whatsapp           VARCHAR(20)  NULL,
  data_hora_cadastro DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_pessoas_cpf_tipo_pessoa UNIQUE (cpf, tipo_pessoa),
  CONSTRAINT chk_pessoas_cpf CHECK (cpf IS NULL OR CHAR_LENGTH(cpf) = 11),
  CONSTRAINT chk_pessoas_tipo_pessoa
    CHECK (tipo_pessoa IN ('PROFESSOR', 'ALUNO', 'FUNCIONARIO', 'PACIENTE', 'RESPONSAVEL'))
);

CREATE TABLE PROFESSORES (
  id_professor   INT          AUTO_INCREMENT PRIMARY KEY,
  id_pessoa      INT          NOT NULL,
  registro_crfa  VARCHAR(20)  NULL,
  coordenador    TINYINT(1)   NOT NULL DEFAULT 0,
  email_login    VARCHAR(100) NOT NULL,
  senha_hash     VARCHAR(255) NOT NULL,
  ultimo_acesso  DATETIME     NULL,
  situacao       VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_professores_pessoa      UNIQUE (id_pessoa),
  CONSTRAINT uk_professores_email_login UNIQUE (email_login),
  CONSTRAINT chk_professores_situacao CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
);

CREATE TABLE ALUNOS (
  id_aluno       INT          AUTO_INCREMENT PRIMARY KEY,
  id_pessoa      INT          NOT NULL,
  ra             VARCHAR(30)  NOT NULL,
  email_login    VARCHAR(100) NOT NULL,
  senha_hash     VARCHAR(255) NOT NULL,
  ultimo_acesso  DATETIME     NULL,
  situacao       VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_alunos_pessoa      UNIQUE (id_pessoa),
  CONSTRAINT uk_alunos_ra          UNIQUE (ra),
  CONSTRAINT uk_alunos_email_login UNIQUE (email_login),
  CONSTRAINT chk_alunos_situacao CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
);

CREATE TABLE FUNCIONARIOS (
  id_funcionario INT          AUTO_INCREMENT PRIMARY KEY,
  id_pessoa      INT          NOT NULL,
  cargo          VARCHAR(50)  NOT NULL,      -- ex.: SECRETÁRIA
  email_login    VARCHAR(100) NOT NULL,
  senha_hash     VARCHAR(255) NOT NULL,
  ultimo_acesso  DATETIME     NULL,
  situacao       VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_funcionarios_pessoa      UNIQUE (id_pessoa),
  CONSTRAINT uk_funcionarios_email_login UNIQUE (email_login),
  CONSTRAINT chk_funcionarios_situacao CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
);

CREATE TABLE PACIENTES (
  id_paciente             INT          AUTO_INCREMENT PRIMARY KEY,
  id_pessoa               INT          NOT NULL,
  cod_prontuario          VARCHAR(20)  NOT NULL,
  local_fisico_prontuario VARCHAR(200) NULL,
  cns                     CHAR(15)     NULL,   -- Cartão Nacional de Saúde (opcional)
  situacao                VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_pacientes_pessoa         UNIQUE (id_pessoa),
  CONSTRAINT uk_pacientes_cod_prontuario UNIQUE (cod_prontuario),
  CONSTRAINT uk_pacientes_cns            UNIQUE (cns),
  CONSTRAINT chk_pacientes_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'ALTA', 'DESLIGADO', 'ARQUIVADO'))
);

CREATE TABLE RESPONSAVEIS (
  id_responsavel INT         AUTO_INCREMENT PRIMARY KEY,
  id_pessoa      INT         NOT NULL,
  situacao       VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_responsaveis_pessoa UNIQUE (id_pessoa),
  CONSTRAINT chk_responsaveis_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

CREATE TABLE RESPONSAVEIS_PACIENTES (
  id_responsavel_paciente INT          AUTO_INCREMENT PRIMARY KEY,
  id_responsavel          INT          NOT NULL,
  id_paciente             INT          NOT NULL,
  grau_parentesco         VARCHAR(50)  NULL,
  observacao              VARCHAR(500) NULL,

  CONSTRAINT uk_responsaveis_pacientes_responsavel_paciente UNIQUE (id_responsavel, id_paciente),
  INDEX idx_responsaveis_pacientes_paciente (id_paciente)
);

-- ---------------------------------------------------------------------
-- Organização acadêmica (grupos são só organizacionais — RN14)
-- ---------------------------------------------------------------------
CREATE TABLE PERIODOS_LETIVOS (
  id_periodo_letivo INT         AUTO_INCREMENT PRIMARY KEY,
  periodo           VARCHAR(20) NOT NULL,     -- ex.: 2026/2
  data_inicio       DATE        NOT NULL,
  data_fim          DATE        NOT NULL,
  situacao          VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_periodos_letivos_periodo UNIQUE (periodo),
  CONSTRAINT chk_periodos_letivos_datas CHECK (data_fim >= data_inicio),
  CONSTRAINT chk_periodos_letivos_situacao CHECK (situacao IN ('ATIVO', 'ENCERRADO', 'CANCELADO'))
);

CREATE TABLE GRUPOS (
  id_grupo INT         AUTO_INCREMENT PRIMARY KEY,
  grupo    VARCHAR(50) NOT NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_grupos_grupo UNIQUE (grupo),
  CONSTRAINT chk_grupos_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

-- Um grupo ATIVO por aluno por período (RN13): coluna gerada + UNIQUE.
CREATE TABLE MATRICULAS (
  id_matricula      INT         AUTO_INCREMENT PRIMARY KEY,
  id_grupo          INT         NOT NULL,
  id_aluno          INT         NOT NULL,
  id_periodo_letivo INT         NOT NULL,
  data_inicio       DATE        NOT NULL,
  data_fim          DATE        NULL,
  situacao          VARCHAR(20) NOT NULL DEFAULT 'ATIVA',
  aluno_ativo       INT GENERATED ALWAYS AS
    (CASE WHEN situacao = 'ATIVA' THEN id_aluno END) STORED,

  CONSTRAINT uk_matriculas_um_grupo_ativo UNIQUE (aluno_ativo, id_periodo_letivo),
  INDEX idx_matriculas_grupo (id_grupo),
  INDEX idx_matriculas_aluno (id_aluno),
  INDEX idx_matriculas_periodo_letivo (id_periodo_letivo),
  CONSTRAINT chk_matriculas_datas CHECK (data_fim IS NULL OR data_fim >= data_inicio),
  CONSTRAINT chk_matriculas_situacao CHECK (situacao IN ('ATIVA', 'ENCERRADA', 'CANCELADA', 'TRANCADA'))
);

-- ---------------------------------------------------------------------
-- Clínicas (o que a clínica chama de "exame")
-- ---------------------------------------------------------------------
CREATE TABLE CLINICAS (
  id_clinica INT         AUTO_INCREMENT PRIMARY KEY,
  clinica    VARCHAR(50) NOT NULL,
  situacao   VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_clinicas_clinica UNIQUE (clinica),
  CONSTRAINT chk_clinicas_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

-- ---------------------------------------------------------------------
-- Paciente ↔ aluno responsável, com histórico. Um atual por paciente
-- (RN09): coluna gerada + UNIQUE. Troca = encerrar + inserir na mesma transação.
-- ---------------------------------------------------------------------
CREATE TABLE PACIENTES_ALUNOS (
  id_paciente_aluno  INT          AUTO_INCREMENT PRIMARY KEY,
  id_paciente        INT          NOT NULL,
  id_aluno           INT          NOT NULL,
  data_inicio        DATE         NOT NULL,
  data_fim           DATE         NULL,
  responsavel_atual  TINYINT(1)   NOT NULL DEFAULT 1,
  motivo_alteracao   VARCHAR(500) NULL,     -- ex.: aluno formou
  id_pessoa_registro INT          NOT NULL, -- usuário que registrou
  data_hora_registro DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paciente_atual     INT GENERATED ALWAYS AS
    (CASE WHEN responsavel_atual = 1 THEN id_paciente END) STORED,

  CONSTRAINT uk_pacientes_alunos_um_atual UNIQUE (paciente_atual),
  INDEX idx_pacientes_alunos_paciente (id_paciente),
  INDEX idx_pacientes_alunos_aluno (id_aluno),
  CONSTRAINT chk_pacientes_alunos_datas CHECK (data_fim IS NULL OR data_fim >= data_inicio),
  CONSTRAINT chk_pacientes_alunos_atual_sem_fim CHECK (responsavel_atual = 0 OR data_fim IS NULL),
  CONSTRAINT chk_pacientes_alunos_anterior_com_fim CHECK (responsavel_atual <> 0 OR data_fim IS NOT NULL)
);

CREATE TABLE PACIENTES_SITUACOES_HISTORICOS (
  id_paciente_situacao_historico INT          AUTO_INCREMENT PRIMARY KEY,
  id_paciente                    INT          NOT NULL,
  situacao_anterior              VARCHAR(20)  NOT NULL,
  situacao_nova                  VARCHAR(20)  NOT NULL,
  motivo                         VARCHAR(500) NOT NULL,
  id_pessoa_registro             INT          NOT NULL,
  data_hora                      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_pacientes_situacoes_historicos_paciente (id_paciente)
);

-- ---------------------------------------------------------------------
-- Atendimentos
-- ---------------------------------------------------------------------
CREATE TABLE ATENDIMENTOS (
  id_atendimento         INT          AUTO_INCREMENT PRIMARY KEY,
  id_paciente            INT          NOT NULL,
  data_hora_agendada     DATETIME     NOT NULL,
  data_hora_atendimento  DATETIME     NULL,
  situacao               VARCHAR(20)  NOT NULL DEFAULT 'AGENDADO',
  falta_justificada      TINYINT(1)   NULL,   -- só quando situacao = FALTOU
  justificativa_situacao VARCHAR(500) NULL,   -- motivo da falta/cancelamento
  id_pessoa_situacao     INT          NULL,   -- quem registrou falta/cancelamento
  data_hora_situacao     DATETIME     NULL,

  INDEX idx_atendimentos_paciente (id_paciente),
  INDEX idx_atendimentos_data_hora_agendada (data_hora_agendada),
  CONSTRAINT chk_atendimentos_situacao
    CHECK (situacao IN ('AGENDADO', 'REALIZADO', 'CANCELADO', 'FALTOU', 'REMARCADO')),
  CONSTRAINT chk_atendimentos_falta
    CHECK ((situacao = 'FALTOU') = (falta_justificada IS NOT NULL))
);

CREATE TABLE ATENDIMENTOS_CLINICAS (
  id_atendimento_clinica INT          AUTO_INCREMENT PRIMARY KEY,
  id_atendimento         INT          NOT NULL,
  id_clinica             INT          NOT NULL,
  observacao             VARCHAR(500) NULL,

  CONSTRAINT uk_atendimentos_clinicas_atendimento_clinica UNIQUE (id_atendimento, id_clinica),
  INDEX idx_atendimentos_clinicas_clinica (id_clinica)
);

-- Equipe do atendimento: cada linha é um aluno OU um professor.
-- No máximo um SUPERVISIONOU por atendimento (RN18): coluna gerada + UNIQUE.
CREATE TABLE ATENDIMENTOS_PARTICIPANTES (
  id_atendimento_participante INT          AUTO_INCREMENT PRIMARY KEY,
  id_atendimento              INT          NOT NULL,
  id_aluno                    INT          NULL,
  id_professor                INT          NULL,
  tipo_participacao           VARCHAR(20)  NOT NULL,
  autor_evolucao              TINYINT(1)   NOT NULL DEFAULT 0,
  observacao                  VARCHAR(500) NULL,
  responsavel_unico           INT GENERATED ALWAYS AS
    (CASE WHEN tipo_participacao = 'SUPERVISIONOU' THEN id_atendimento END) STORED,

  CONSTRAINT uk_atendimentos_participantes_um_responsavel UNIQUE (responsavel_unico),
  CONSTRAINT uk_atendimentos_participantes_aluno     UNIQUE (id_atendimento, id_aluno),
  CONSTRAINT uk_atendimentos_participantes_professor UNIQUE (id_atendimento, id_professor),
  INDEX idx_atendimentos_participantes_aluno (id_aluno),
  INDEX idx_atendimentos_participantes_professor (id_professor),
  CONSTRAINT chk_atendimentos_participantes_aluno_ou_professor
    CHECK ((id_aluno IS NULL) <> (id_professor IS NULL)),
  CONSTRAINT chk_atendimentos_participantes_tipo
    CHECK (tipo_participacao IN ('EXECUTOU', 'ACOMPANHOU', 'SUPERVISIONOU')),
  CONSTRAINT chk_atendimentos_participantes_supervisao
    CHECK (tipo_participacao <> 'SUPERVISIONOU' OR id_professor IS NOT NULL)
);

-- ---------------------------------------------------------------------
-- Documentos clínicos. Fluxo comum: RASCUNHO → AGUARDANDO_APROVACAO →
-- APROVADO (PTD tem também CONCLUIDO). Aprovador é sempre professor.
-- ---------------------------------------------------------------------
CREATE TABLE EVOLUCOES (
  id_evolucao                INT         AUTO_INCREMENT PRIMARY KEY,
  id_atendimento             INT         NOT NULL,
  texto                      TEXT        NOT NULL,
  situacao                   VARCHAR(25) NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao          INT         NOT NULL,   -- aluno ou professor
  data_hora_criacao          DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_pessoa_ultima_alteracao INT         NULL,
  data_hora_ultima_alteracao DATETIME    NULL,
  id_professor_aprovacao     INT         NULL,
  data_hora_aprovacao        DATETIME    NULL,

  CONSTRAINT uk_evolucoes_atendimento UNIQUE (id_atendimento),
  INDEX idx_evolucoes_situacao (situacao),
  CONSTRAINT chk_evolucoes_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_evolucoes_aprovacao CHECK (
       (situacao =  'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
    OR (situacao <> 'APROVADO' AND id_professor_aprovacao IS NULL     AND data_hora_aprovacao IS NULL))
);

-- Texto anterior gravado pela API antes de cada alteração (RN33).
CREATE TABLE EVOLUCOES_HISTORICOS (
  id_evolucao_historico INT      AUTO_INCREMENT PRIMARY KEY,
  id_evolucao           INT      NOT NULL,
  texto_anterior        TEXT     NOT NULL,
  id_pessoa_alteracao   INT      NOT NULL,
  data_hora_alteracao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_evolucoes_historicos_evolucao (id_evolucao)
);

-- Botões de texto-padrão na tela da evolução (ex.: CANCELADO, FALTOU).
CREATE TABLE MODELOS_TEXTO (
  id_modelo_texto   INT         AUTO_INCREMENT PRIMARY KEY,
  nome_botao        VARCHAR(50) NOT NULL,
  texto             TEXT        NOT NULL,
  ordem             INT         NOT NULL DEFAULT 0,
  situacao          VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
  id_pessoa_criacao INT         NOT NULL,
  data_hora_criacao DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_modelos_texto_nome_botao UNIQUE (nome_botao),
  CONSTRAINT chk_modelos_texto_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

-- PTG — Planejamento Terapêutico Geral: um por paciente.
-- alteracao/objetivo_especifico/estrategia guardam a lista numerada da coluna do formulário.
CREATE TABLE PTGS (
  id_ptg                     INT          AUTO_INCREMENT PRIMARY KEY,
  id_paciente                INT          NOT NULL,
  data_avaliacao             DATE         NULL,
  hipotese_diagnostica       VARCHAR(500) NULL,
  alteracao                  TEXT         NULL,
  objetivo_especifico        TEXT         NULL,
  estrategia                 TEXT         NULL,
  situacao                   VARCHAR(25)  NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao          INT          NOT NULL,
  data_hora_criacao          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_pessoa_ultima_alteracao INT          NULL,
  data_hora_ultima_alteracao DATETIME     NULL,
  id_professor_aprovacao     INT          NULL,
  data_hora_aprovacao        DATETIME     NULL,

  CONSTRAINT uk_ptgs_paciente UNIQUE (id_paciente),
  INDEX idx_ptgs_situacao (situacao),
  CONSTRAINT chk_ptgs_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_ptgs_aprovacao CHECK (
       (situacao =  'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
    OR (situacao <> 'APROVADO' AND id_professor_aprovacao IS NULL     AND data_hora_aprovacao IS NULL))
);

-- PTD — Planejamento Terapêutico Diário: um por atendimento, duas aprovações
-- (APROVADO = planejamento, sem resultado; CONCLUIDO = com resultado).
CREATE TABLE PTDS (
  id_ptd                      INT          AUTO_INCREMENT PRIMARY KEY,
  id_atendimento              INT          NOT NULL,
  diagnostico_fonoaudiologico VARCHAR(500) NULL,
  alteracao                   TEXT         NULL,
  objetivo_especifico         TEXT         NULL,
  estrategia                  TEXT         NULL,
  resultado                   TEXT         NULL,   -- preenchido após o atendimento
  referencia                  TEXT         NULL,
  situacao                    VARCHAR(25)  NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao           INT          NOT NULL,
  data_hora_criacao           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_pessoa_ultima_alteracao  INT          NULL,
  data_hora_ultima_alteracao  DATETIME     NULL,
  id_professor_aprovacao      INT          NULL,
  data_hora_aprovacao         DATETIME     NULL,

  CONSTRAINT uk_ptds_atendimento UNIQUE (id_atendimento),
  INDEX idx_ptds_situacao (situacao),
  CONSTRAINT chk_ptds_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO', 'CONCLUIDO')),
  CONSTRAINT chk_ptds_aprovacao CHECK (
       (situacao IN     ('APROVADO', 'CONCLUIDO') AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
    OR (situacao NOT IN ('APROVADO', 'CONCLUIDO') AND id_professor_aprovacao IS NULL     AND data_hora_aprovacao IS NULL)),
  CONSTRAINT chk_ptds_fases
    CHECK ((situacao <> 'APROVADO'  OR resultado IS NULL)
       AND (situacao <> 'CONCLUIDO' OR resultado IS NOT NULL))
);

-- Anamneses: 4 formulários fixos; estrutura versionada no código,
-- resposta em JSON; campos comuns em colunas próprias.
CREATE TABLE ANAMNESES (
  id_anamnese                INT          AUTO_INCREMENT PRIMARY KEY,
  id_paciente                INT          NOT NULL,
  id_atendimento             INT          NULL,      -- opcional; a API confere que é do mesmo paciente
  tipo_formulario            VARCHAR(40)  NOT NULL,
  versao_formulario          VARCHAR(10)  NOT NULL,  -- versão do esquema do formulário
  data_avaliacao             DATE         NOT NULL,
  queixa_principal           TEXT         NULL,
  encaminhado_por            VARCHAR(255) NULL,
  resposta                   JSON         NOT NULL,
  situacao                   VARCHAR(25)  NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao          INT          NOT NULL,
  data_hora_criacao          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_pessoa_ultima_alteracao INT          NULL,
  data_hora_ultima_alteracao DATETIME     NULL,
  id_professor_aprovacao     INT          NULL,
  data_hora_aprovacao        DATETIME     NULL,

  INDEX idx_anamneses_paciente (id_paciente),
  INDEX idx_anamneses_atendimento (id_atendimento),
  INDEX idx_anamneses_tipo_formulario (tipo_formulario),
  INDEX idx_anamneses_situacao (situacao),
  CONSTRAINT chk_anamneses_tipo_formulario CHECK (tipo_formulario IN (
    'TRIAGEM_INFANTIL_MO',          -- Anamnese/Triagem Infantil (+ escrita/leitura)
    'TRIAGEM_ADULTO',               -- Anamnese Adulto + Triagem
    'ANAMNESE_VOCAL',               -- Clínica de Voz
    'ANAMNESE_LINGUAGEM_INFANTIL'   -- Clínica de Linguagem Infantil
  )),
  CONSTRAINT chk_anamneses_resposta CHECK (JSON_VALID(resposta)),
  CONSTRAINT chk_anamneses_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_anamneses_aprovacao CHECK (
       (situacao =  'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
    OR (situacao <> 'APROVADO' AND id_professor_aprovacao IS NULL     AND data_hora_aprovacao IS NULL))
);

-- ---------------------------------------------------------------------
-- Sistema
-- ---------------------------------------------------------------------
CREATE TABLE CONFIGURACOES (
  id_configuracao     INT           AUTO_INCREMENT PRIMARY KEY,
  chave               VARCHAR(100)  NOT NULL,   -- ex.: drive_pasta_raiz_id, vivver_url
  valor               VARCHAR(1000) NOT NULL,
  descricao           VARCHAR(255)  NULL,
  id_pessoa_alteracao INT           NULL,
  data_hora_alteracao DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uk_configuracoes_chave UNIQUE (chave)
);

-- Pasta do Google Drive de cada atendimento (o banco guarda só a pasta).
-- sequencia: linha do tempo por paciente (RN42). A API confere que
-- id_paciente é o mesmo do atendimento (RN43).
CREATE TABLE ATENDIMENTOS_PASTAS_DRIVE (
  id_atendimento_pasta_drive INT          AUTO_INCREMENT PRIMARY KEY,
  id_atendimento             INT          NOT NULL,
  id_paciente                INT          NOT NULL,
  sequencia                  INT          NOT NULL,
  drive_folder_id            VARCHAR(100) NOT NULL,   -- nomes da API do Google
  drive_folder_url           VARCHAR(500) NOT NULL,
  nome_pasta                 VARCHAR(255) NOT NULL,
  id_pessoa_criacao          INT          NOT NULL,   -- quem fez o 1º envio
  data_hora_criacao          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_atendimentos_pastas_drive_atendimento UNIQUE (id_atendimento),
  CONSTRAINT uk_atendimentos_pastas_drive_folder      UNIQUE (drive_folder_id),
  CONSTRAINT uk_atendimentos_pastas_drive_sequencia   UNIQUE (id_paciente, sequencia)
);

-- Quadro de avisos. id_perfil_destino NULL = para todos.
CREATE TABLE NOTIFICACOES (
  id_notificacao    INT          AUTO_INCREMENT PRIMARY KEY,
  tipo_evento       VARCHAR(50)  NOT NULL,   -- ex.: PTD_CRIADO
  mensagem          VARCHAR(255) NOT NULL,
  tabela_ref        VARCHAR(50)  NULL,       -- registro de origem (tabela + id)
  id_ref            INT          NULL,
  id_perfil_destino INT          NULL,
  id_pessoa_autor   INT          NOT NULL,
  data_hora         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_notificacoes_data_hora (data_hora)
);

CREATE TABLE NOTIFICACOES_LEITURAS (
  id_notificacao_leitura INT      AUTO_INCREMENT PRIMARY KEY,
  id_notificacao         INT      NOT NULL,
  id_pessoa              INT      NOT NULL,
  data_hora_leitura      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_notificacoes_leituras_notificacao_pessoa UNIQUE (id_notificacao, id_pessoa),
  INDEX idx_notificacoes_leituras_pessoa (id_pessoa)
);

-- Trilha de auditoria (LGPD): INSERT/UPDATE/DELETE/LOGIN/VIEW.
CREATE TABLE LOGS_AUDITORIA (
  id_log_auditoria INT         AUTO_INCREMENT PRIMARY KEY,
  id_pessoa        INT         NULL,
  acao             VARCHAR(20) NOT NULL,
  tabela           VARCHAR(50) NOT NULL,
  id_registro      INT         NULL,
  dado_anterior    JSON        NULL,
  dado_posterior   JSON        NULL,
  ip               VARCHAR(45) NULL,
  data_hora        DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_logs_auditoria_tabela_registro (tabela, id_registro),
  INDEX idx_logs_auditoria_pessoa (id_pessoa)
);

-- ---------------------------------------------------------------------
-- Permissões configuráveis por perfil (sem linha = negado)
-- ---------------------------------------------------------------------
CREATE TABLE PERFIS (
  id_perfil INT          AUTO_INCREMENT PRIMARY KEY,
  codigo    VARCHAR(20)  NOT NULL,
  descricao VARCHAR(100) NOT NULL,

  CONSTRAINT uk_perfis_codigo UNIQUE (codigo)
);

CREATE TABLE PERMISSOES (
  id_permissao INT          AUTO_INCREMENT PRIMARY KEY,
  codigo       VARCHAR(50)  NOT NULL,
  modulo       VARCHAR(30)  NOT NULL,
  descricao    VARCHAR(255) NOT NULL,
  usa_escopo   TINYINT(1)   NOT NULL DEFAULT 0,  -- 1 = ação sobre paciente (TODOS/VINCULADOS)

  CONSTRAINT uk_permissoes_codigo UNIQUE (codigo)
);

CREATE TABLE PERFIS_PERMISSOES (
  id_perfil_permissao INT         AUTO_INCREMENT PRIMARY KEY,
  id_perfil           INT         NOT NULL,
  id_permissao        INT         NOT NULL,
  escopo              VARCHAR(20) NOT NULL DEFAULT 'TODOS',
  id_pessoa_alteracao INT         NULL,
  data_hora_alteracao DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uk_perfis_permissoes_perfil_permissao UNIQUE (id_perfil, id_permissao),
  INDEX idx_perfis_permissoes_permissao (id_permissao),
  CONSTRAINT chk_perfis_permissoes_escopo CHECK (escopo IN ('TODOS', 'VINCULADOS'))
);

-- =====================================================================
-- 2. RELACIONAMENTOS
-- Colunas usadas em CHECK ou em coluna gerada não aceitam ação em
-- cascata no MySQL: nessas, ON UPDATE RESTRICT (as PKs não mudam).
-- =====================================================================

-- Pessoas e subtipos
ALTER TABLE PROFESSORES  ADD CONSTRAINT fk_professores_pessoas  FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ALUNOS       ADD CONSTRAINT fk_alunos_pessoas       FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE FUNCIONARIOS ADD CONSTRAINT fk_funcionarios_pessoas FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PACIENTES    ADD CONSTRAINT fk_pacientes_pessoas    FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE RESPONSAVEIS ADD CONSTRAINT fk_responsaveis_pessoas FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE RESPONSAVEIS_PACIENTES ADD CONSTRAINT fk_responsaveis_pacientes_responsaveis FOREIGN KEY (id_responsavel) REFERENCES RESPONSAVEIS (id_responsavel) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE RESPONSAVEIS_PACIENTES ADD CONSTRAINT fk_responsaveis_pacientes_pacientes   FOREIGN KEY (id_paciente)    REFERENCES PACIENTES (id_paciente)       ON DELETE CASCADE ON UPDATE CASCADE;

-- Acadêmico
ALTER TABLE MATRICULAS ADD CONSTRAINT fk_matriculas_grupos           FOREIGN KEY (id_grupo)          REFERENCES GRUPOS (id_grupo)                   ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE MATRICULAS ADD CONSTRAINT fk_matriculas_alunos           FOREIGN KEY (id_aluno)          REFERENCES ALUNOS (id_aluno)                   ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE MATRICULAS ADD CONSTRAINT fk_matriculas_periodos_letivos FOREIGN KEY (id_periodo_letivo) REFERENCES PERIODOS_LETIVOS (id_periodo_letivo) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Pacientes
ALTER TABLE PACIENTES_ALUNOS ADD CONSTRAINT fk_pacientes_alunos_pacientes        FOREIGN KEY (id_paciente)        REFERENCES PACIENTES (id_paciente) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PACIENTES_ALUNOS ADD CONSTRAINT fk_pacientes_alunos_alunos           FOREIGN KEY (id_aluno)           REFERENCES ALUNOS (id_aluno)       ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PACIENTES_ALUNOS ADD CONSTRAINT fk_pacientes_alunos_pessoas_registro FOREIGN KEY (id_pessoa_registro) REFERENCES PESSOAS (id_pessoa)     ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE PACIENTES_SITUACOES_HISTORICOS ADD CONSTRAINT fk_pacientes_situacoes_historicos_pacientes        FOREIGN KEY (id_paciente)        REFERENCES PACIENTES (id_paciente) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PACIENTES_SITUACOES_HISTORICOS ADD CONSTRAINT fk_pacientes_situacoes_historicos_pessoas_registro FOREIGN KEY (id_pessoa_registro) REFERENCES PESSOAS (id_pessoa)     ON DELETE RESTRICT ON UPDATE CASCADE;

-- Atendimentos
ALTER TABLE ATENDIMENTOS ADD CONSTRAINT fk_atendimentos_pacientes         FOREIGN KEY (id_paciente)        REFERENCES PACIENTES (id_paciente) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS ADD CONSTRAINT fk_atendimentos_pessoas_situacao FOREIGN KEY (id_pessoa_situacao) REFERENCES PESSOAS (id_pessoa)     ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE ATENDIMENTOS_CLINICAS ADD CONSTRAINT fk_atendimentos_clinicas_atendimentos FOREIGN KEY (id_atendimento) REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS_CLINICAS ADD CONSTRAINT fk_atendimentos_clinicas_clinicas     FOREIGN KEY (id_clinica)     REFERENCES CLINICAS (id_clinica)         ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE ATENDIMENTOS_PARTICIPANTES ADD CONSTRAINT fk_atendimentos_participantes_atendimentos FOREIGN KEY (id_atendimento) REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ATENDIMENTOS_PARTICIPANTES ADD CONSTRAINT fk_atendimentos_participantes_alunos       FOREIGN KEY (id_aluno)       REFERENCES ALUNOS (id_aluno)             ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ATENDIMENTOS_PARTICIPANTES ADD CONSTRAINT fk_atendimentos_participantes_professores  FOREIGN KEY (id_professor)   REFERENCES PROFESSORES (id_professor)    ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Evolução
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_atendimentos               FOREIGN KEY (id_atendimento)             REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_pessoas_criacao            FOREIGN KEY (id_pessoa_criacao)          REFERENCES PESSOAS (id_pessoa)           ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_pessoas_ultima_alteracao   FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa)           ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_professores_aprovacao      FOREIGN KEY (id_professor_aprovacao)     REFERENCES PROFESSORES (id_professor)    ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE EVOLUCOES_HISTORICOS ADD CONSTRAINT fk_evolucoes_historicos_evolucoes         FOREIGN KEY (id_evolucao)         REFERENCES EVOLUCOES (id_evolucao) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES_HISTORICOS ADD CONSTRAINT fk_evolucoes_historicos_pessoas_alteracao FOREIGN KEY (id_pessoa_alteracao) REFERENCES PESSOAS (id_pessoa)     ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE MODELOS_TEXTO ADD CONSTRAINT fk_modelos_texto_pessoas_criacao FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;

-- PTG e PTD
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_pacientes                  FOREIGN KEY (id_paciente)                REFERENCES PACIENTES (id_paciente)    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_pessoas_criacao            FOREIGN KEY (id_pessoa_criacao)          REFERENCES PESSOAS (id_pessoa)        ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_pessoas_ultima_alteracao   FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa)        ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_professores_aprovacao      FOREIGN KEY (id_professor_aprovacao)     REFERENCES PROFESSORES (id_professor) ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_atendimentos               FOREIGN KEY (id_atendimento)             REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_pessoas_criacao            FOREIGN KEY (id_pessoa_criacao)          REFERENCES PESSOAS (id_pessoa)           ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_pessoas_ultima_alteracao   FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa)           ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_professores_aprovacao      FOREIGN KEY (id_professor_aprovacao)     REFERENCES PROFESSORES (id_professor)    ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Anamneses
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pacientes                FOREIGN KEY (id_paciente)                REFERENCES PACIENTES (id_paciente)       ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_atendimentos             FOREIGN KEY (id_atendimento)             REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pessoas_criacao          FOREIGN KEY (id_pessoa_criacao)          REFERENCES PESSOAS (id_pessoa)           ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pessoas_ultima_alteracao FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa)           ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_professores_aprovacao    FOREIGN KEY (id_professor_aprovacao)     REFERENCES PROFESSORES (id_professor)    ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Sistema
ALTER TABLE CONFIGURACOES ADD CONSTRAINT fk_configuracoes_pessoas_alteracao FOREIGN KEY (id_pessoa_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE ATENDIMENTOS_PASTAS_DRIVE ADD CONSTRAINT fk_atendimentos_pastas_drive_atendimentos    FOREIGN KEY (id_atendimento)    REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ATENDIMENTOS_PASTAS_DRIVE ADD CONSTRAINT fk_atendimentos_pastas_drive_pacientes       FOREIGN KEY (id_paciente)       REFERENCES PACIENTES (id_paciente)       ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ATENDIMENTOS_PASTAS_DRIVE ADD CONSTRAINT fk_atendimentos_pastas_drive_pessoas_criacao FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa)           ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE NOTIFICACOES ADD CONSTRAINT fk_notificacoes_perfis_destino FOREIGN KEY (id_perfil_destino) REFERENCES PERFIS (id_perfil)   ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE NOTIFICACOES ADD CONSTRAINT fk_notificacoes_pessoas_autor  FOREIGN KEY (id_pessoa_autor)   REFERENCES PESSOAS (id_pessoa)  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE NOTIFICACOES_LEITURAS ADD CONSTRAINT fk_notificacoes_leituras_notificacoes FOREIGN KEY (id_notificacao) REFERENCES NOTIFICACOES (id_notificacao) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE NOTIFICACOES_LEITURAS ADD CONSTRAINT fk_notificacoes_leituras_pessoas      FOREIGN KEY (id_pessoa)      REFERENCES PESSOAS (id_pessoa)           ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE LOGS_AUDITORIA ADD CONSTRAINT fk_logs_auditoria_pessoas FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE SET NULL ON UPDATE CASCADE;

-- Permissões
ALTER TABLE PERFIS_PERMISSOES ADD CONSTRAINT fk_perfis_permissoes_perfis             FOREIGN KEY (id_perfil)           REFERENCES PERFIS (id_perfil)       ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE PERFIS_PERMISSOES ADD CONSTRAINT fk_perfis_permissoes_permissoes         FOREIGN KEY (id_permissao)        REFERENCES PERMISSOES (id_permissao) ON DELETE CASCADE  ON UPDATE CASCADE;
ALTER TABLE PERFIS_PERMISSOES ADD CONSTRAINT fk_perfis_permissoes_pessoas_alteracao  FOREIGN KEY (id_pessoa_alteracao) REFERENCES PESSOAS (id_pessoa)       ON DELETE SET NULL ON UPDATE CASCADE;

-- =====================================================================
-- 3. VIEWS
-- =====================================================================

-- Login: une as três categorias que acessam o sistema (perfil = categoria).
CREATE VIEW VW_LOGINS AS
  SELECT 'PROFESSOR' AS perfil, p.id_pessoa, p.id_professor AS id_categoria,
         p.email_login, p.senha_hash, p.situacao
    FROM PROFESSORES p
  UNION ALL
  SELECT 'ALUNO', a.id_pessoa, a.id_aluno, a.email_login, a.senha_hash, a.situacao
    FROM ALUNOS a
  UNION ALL
  SELECT 'FUNCIONARIO', f.id_pessoa, f.id_funcionario, f.email_login, f.senha_hash, f.situacao
    FROM FUNCIONARIOS f;

-- Pacientes que cada aluno pode ver (escopo VINCULADOS — RN07).
CREATE VIEW VW_ACESSO_ALUNO_PACIENTE AS
  SELECT pa.id_aluno, pa.id_paciente, 'RESPONSAVEL' AS origem_acesso
    FROM PACIENTES_ALUNOS pa
  UNION
  SELECT ap.id_aluno, a.id_paciente, 'PARTICIPANTE'
    FROM ATENDIMENTOS_PARTICIPANTES ap
    JOIN ATENDIMENTOS a ON a.id_atendimento = ap.id_atendimento
   WHERE ap.id_aluno IS NOT NULL;

-- Permissões efetivas de cada pessoa ativa (perfil + COORDENADOR — RN05, RN06).
CREATE VIEW VW_PERMISSOES_PESSOA AS
  SELECT l.id_pessoa, l.perfil, pm.codigo AS codigo_permissao, pp.escopo
    FROM VW_LOGINS l
    JOIN PERFIS pf             ON pf.codigo       = l.perfil
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao
   WHERE l.situacao = 'ATIVO'
  UNION
  SELECT p.id_pessoa, 'COORDENADOR', pm.codigo, pp.escopo
    FROM PROFESSORES p
    JOIN PERFIS pf             ON pf.codigo       = 'COORDENADOR'
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao
   WHERE p.coordenador = 1 AND p.situacao = 'ATIVO';

-- =====================================================================
-- 4. CARGA INICIAL (catálogo de perfis e permissões, definido com a clínica)
-- =====================================================================

INSERT INTO PERFIS (codigo, descricao) VALUES
  ('PROFESSOR',   'Professor supervisor'),
  ('COORDENADOR', 'Professor coordenador (soma ao perfil PROFESSOR)'),
  ('ALUNO',       'Aluno extensionista'),
  ('FUNCIONARIO', 'Secretaria e demais colaboradores');

INSERT INTO PERMISSOES (codigo, modulo, descricao, usa_escopo) VALUES
  ('PACIENTE_VER',             'PACIENTES',    'Ver paciente e seu histórico',             1),
  ('PACIENTE_CADASTRAR',       'PACIENTES',    'Cadastrar/editar paciente',                0),
  ('RESPONSAVEL_CADASTRAR',    'PACIENTES',    'Cadastrar/editar responsável',             0),
  ('ALUNO_RESPONSAVEL_TROCAR', 'PACIENTES',    'Definir/trocar o aluno responsável',       0),
  ('ATENDIMENTO_AGENDAR',      'ATENDIMENTOS', 'Agendar, remarcar e cancelar atendimento', 0),
  ('FALTA_REGISTRAR',          'ATENDIMENTOS', 'Registrar falta do paciente',              0),
  ('EQUIPE_GERENCIAR',         'ATENDIMENTOS', 'Montar a equipe do atendimento',           1),
  ('DOCUMENTO_LER',            'DOCUMENTOS',   'Ler evolução, PTD, PTG e anamnese',        1),
  ('DOCUMENTO_EDITAR',         'DOCUMENTOS',   'Preencher/alterar documentos clínicos',    1),
  ('DOCUMENTO_APROVAR',        'DOCUMENTOS',   'Aprovar documentos clínicos',              1),
  ('MIDIA_ENVIAR',             'DOCUMENTOS',   'Enviar mídias para o Drive',               1),
  ('MODELO_TEXTO_GERENCIAR',   'SISTEMA',      'Criar/editar modelos de texto',            0),
  ('CONFIGURACAO_GERENCIAR',   'SISTEMA',      'Alterar configurações (pasta do Drive)',   0),
  ('PERMISSAO_GERENCIAR',      'SISTEMA',      'Alterar as permissões dos perfis',         0),
  ('RELATORIO_VER',            'RELATORIOS',   'Ver relatórios e painel',                  0);

-- Matriz de acesso, escrita pelos códigos e convertida para os ids.
INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, m.escopo
  FROM (
            SELECT 'FUNCIONARIO' AS perfil, 'PACIENTE_VER'             AS permissao, 'TODOS'      AS escopo
  UNION ALL SELECT 'FUNCIONARIO', 'PACIENTE_CADASTRAR',       'TODOS'
  UNION ALL SELECT 'FUNCIONARIO', 'RESPONSAVEL_CADASTRAR',    'TODOS'
  UNION ALL SELECT 'FUNCIONARIO', 'ATENDIMENTO_AGENDAR',      'TODOS'
  UNION ALL SELECT 'FUNCIONARIO', 'FALTA_REGISTRAR',          'TODOS'
  UNION ALL SELECT 'FUNCIONARIO', 'DOCUMENTO_LER',            'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'PACIENTE_VER',             'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'ALUNO_RESPONSAVEL_TROCAR', 'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'EQUIPE_GERENCIAR',         'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'DOCUMENTO_LER',            'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'DOCUMENTO_EDITAR',         'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'DOCUMENTO_APROVAR',        'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'MIDIA_ENVIAR',             'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'MODELO_TEXTO_GERENCIAR',   'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'CONFIGURACAO_GERENCIAR',   'TODOS'
  UNION ALL SELECT 'PROFESSOR',   'RELATORIO_VER',            'TODOS'
  UNION ALL SELECT 'ALUNO',       'PACIENTE_VER',             'VINCULADOS'
  UNION ALL SELECT 'ALUNO',       'DOCUMENTO_LER',            'VINCULADOS'
  UNION ALL SELECT 'ALUNO',       'DOCUMENTO_EDITAR',         'VINCULADOS'
  UNION ALL SELECT 'ALUNO',       'MIDIA_ENVIAR',             'VINCULADOS'
  UNION ALL SELECT 'ALUNO',       'MODELO_TEXTO_GERENCIAR',   'TODOS'
  UNION ALL SELECT 'COORDENADOR', 'PERMISSAO_GERENCIAR',      'TODOS'
  ) m
  JOIN PERFIS pf     ON pf.codigo = m.perfil
  JOIN PERMISSOES pm ON pm.codigo = m.permissao;


-- #####################################################################
-- Migração 001_permissoes_cadastros_avisos.sql
-- #####################################################################

-- =============================================================================
-- Migração:      001_permissoes_cadastros_avisos
-- Título:        Códigos de permissão que faltavam (equipe, acadêmico, clínicas, situação do paciente, aviso manual)
-- Etapa / ref.:  1.3 (B-01) / R-060
-- Proposta em:   2026-11-16
-- Status:        Executada
-- Execução:      local: 2026-11-16 (dono) | produção: PENDENTE
-- Motivo:        Sem código no catálogo, ninguém pode fazer a ação (sem linha = negado). Destrava as etapas
--                4.4/4.5/4.8b (equipe), 5.1–5.3 (acadêmico), 5.4b/5.5b (situação do paciente), 6.1 (clínicas)
--                e 8.7 (aviso manual). Distribuição mínima: cada código só para quem certamente precisa;
--                a clínica pode ampliar depois (ex.: secretária cadastrar alunos) com uma linha em PERFIS_PERMISSOES.
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
--                 WHERE pm.codigo IN ('USUARIO_GERENCIAR','ACADEMICO_GERENCIAR','PACIENTE_SITUACAO_ALTERAR',
--                                     'CLINICA_GERENCIAR','AVISO_PUBLICAR');
--                DELETE FROM PERMISSOES WHERE codigo IN (mesma lista);
-- =============================================================================

USE clinica_fonoaudiologia;

-- Catálogo: os mesmos códigos de backend/src/shared/permissoes.js e frontend/src/lib/permissoes.js.
INSERT INTO PERMISSOES (codigo, modulo, descricao, usa_escopo) VALUES
  ('USUARIO_GERENCIAR',         'CADASTROS',  'Cadastrar/editar professores, alunos e funcionários, bloquear e redefinir senha', 0),
  ('ACADEMICO_GERENCIAR',       'ACADEMICO',  'Gerenciar períodos letivos, grupos e matrículas',                                0),
  ('PACIENTE_SITUACAO_ALTERAR', 'PACIENTES',  'Mudar a situação do paciente (alta, desligamento, arquivamento)',                0),
  ('CLINICA_GERENCIAR',         'SISTEMA',    'Cadastrar/editar clínicas',                                                       0),
  ('AVISO_PUBLICAR',            'AVISOS',     'Publicar aviso manual no quadro (todos ou um perfil)',                           0);

-- Quem recebe (proposta — confirmar com a clínica):
--   coordenação: equipe, acadêmico e clínicas (cadastros que afetam todo o semestre);
--   professores: situação do paciente e aviso manual (RF43: "professor ou coordenação" — o coordenador é professor).
INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM (
            SELECT 'COORDENADOR' AS perfil, 'USUARIO_GERENCIAR' AS permissao
  UNION ALL SELECT 'COORDENADOR', 'ACADEMICO_GERENCIAR'
  UNION ALL SELECT 'COORDENADOR', 'CLINICA_GERENCIAR'
  UNION ALL SELECT 'PROFESSOR',   'PACIENTE_SITUACAO_ALTERAR'
  UNION ALL SELECT 'PROFESSOR',   'AVISO_PUBLICAR'
  ) m
  JOIN PERFIS pf     ON pf.codigo = m.perfil
  JOIN PERMISSOES pm ON pm.codigo = m.permissao;


-- #####################################################################
-- Migração 002_permissoes_secretaria_alunos.sql
-- #####################################################################

-- =============================================================================
-- Migração:      002_permissoes_secretaria_alunos
-- Título:        Secretária cadastra equipe e clínicas; alunos publicam aviso (resposta da P19)
-- Etapa / ref.:  1.3 (P19) / R-065
-- Proposta em:   2026-11-16
-- Status:        Executada
-- Execução:      local: 2026-11-18 (dono) | produção: PENDENTE
-- Motivo:        Resposta do dono à P19 ("sim, podem"): a secretaria também cadastra professores, alunos e
--                funcionários (bloqueio e senha inclusos) e clínicas; os alunos também publicam avisos no quadro.
--                Acadêmico (períodos, grupos, matrículas) e situação do paciente não mudam.
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp
--                  JOIN PERFIS pf     ON pf.id_perfil    = pp.id_perfil
--                  JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
--                 WHERE (pf.codigo = 'FUNCIONARIO' AND pm.codigo IN ('USUARIO_GERENCIAR', 'CLINICA_GERENCIAR'))
--                    OR (pf.codigo = 'ALUNO'       AND pm.codigo = 'AVISO_PUBLICAR');
-- =============================================================================

USE clinica_fonoaudiologia;

INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM (
            SELECT 'FUNCIONARIO' AS perfil, 'USUARIO_GERENCIAR' AS permissao
  UNION ALL SELECT 'FUNCIONARIO', 'CLINICA_GERENCIAR'
  UNION ALL SELECT 'ALUNO',       'AVISO_PUBLICAR'
  ) m
  JOIN PERFIS pf     ON pf.codigo = m.perfil
  JOIN PERMISSOES pm ON pm.codigo = m.permissao;


-- #####################################################################
-- Migração 003_exames_clinicas.sql
-- #####################################################################

-- =============================================================================
-- Migração:      003_exames_clinicas
-- Título:        Exames cadastrados e vinculados às clínicas (catálogo + vínculo clínica × exame)
-- Etapa / ref.:  12.8 / R-080
-- Proposta em:   2026-11-17
-- Status:        Executada
-- Execução:      local: 2026-11-18 (dono) | produção: PENDENTE
-- Motivo:        Decisão do dono (17/11, ADR-20): "colocar exames dentro das clínicas; precisarão ser
--                cadastrados e vinculados". Um exame (ex.: Audiometria Tonal) pode servir a mais de uma
--                clínica, então o vínculo é N:N, numa tabela associativa com PK própria + UNIQUE do par.
--                Exame nunca é apagado (só inativado); o vínculo pode ser desfeito (é configuração).
--                Permissão: a mesma CLINICA_GERENCIAR (sem código novo).
--                Ainda NÃO liga exame ao atendimento (quais exames foram feitos na sessão) — fica para
--                quando a clínica confirmar (pendência P20).
-- Reversão:      DROP TABLE CLINICAS_EXAMES; DROP TABLE EXAMES;
-- =============================================================================

USE clinica_fonoaudiologia;

-- Catálogo de exames (avaliações, testes) da clínica-escola.
CREATE TABLE EXAMES (
  id_exame  INT          AUTO_INCREMENT PRIMARY KEY,
  exame     VARCHAR(100) NOT NULL,
  descricao VARCHAR(500) NULL,
  situacao  VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_exames_exame UNIQUE (exame),
  CONSTRAINT chk_exames_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Quais exames cada clínica oferece (N:N).
CREATE TABLE CLINICAS_EXAMES (
  id_clinica_exame INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  id_clinica       INT NOT NULL,
  id_exame         INT NOT NULL,

  CONSTRAINT uk_clinicas_exames_clinica_exame UNIQUE (id_clinica, id_exame),
  INDEX idx_clinicas_exames_exame (id_exame)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

ALTER TABLE CLINICAS_EXAMES ADD CONSTRAINT fk_clinicas_exames_clinicas FOREIGN KEY (id_clinica) REFERENCES CLINICAS (id_clinica) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE CLINICAS_EXAMES ADD CONSTRAINT fk_clinicas_exames_exames   FOREIGN KEY (id_exame)   REFERENCES EXAMES (id_exame)     ON DELETE RESTRICT ON UPDATE CASCADE;

-- -----------------------------------------------------------------------------
-- OPCIONAL (desenvolvimento/demonstração): exames fictícios ligados às clínicas do seed
-- (1 Voz · 2 Linguagem Infantil · 3 Motricidade Orofacial). Não rodar em produção.
-- -----------------------------------------------------------------------------
-- INSERT INTO EXAMES (exame, descricao) VALUES
--   ('Análise Acústica da Voz',            'Parâmetros acústicos da voz (frequência, jitter, shimmer).'),
--   ('Avaliação Perceptivo-Auditiva',      'Escala GRBASI.'),
--   ('Avaliação de Linguagem',             'Linguagem expressiva e receptiva.'),
--   ('Avaliação de Fala',                  'Fonologia e articulação.'),
--   ('Avaliação Miofuncional Orofacial',   'Protocolo MBGR/AMIOFE.');
-- INSERT INTO CLINICAS_EXAMES (id_clinica, id_exame)
-- SELECT c.id_clinica, e.id_exame FROM CLINICAS c JOIN EXAMES e
--  WHERE (c.clinica = 'Voz'                   AND e.exame IN ('Análise Acústica da Voz', 'Avaliação Perceptivo-Auditiva'))
--     OR (c.clinica = 'Linguagem Infantil'    AND e.exame IN ('Avaliação de Linguagem', 'Avaliação de Fala'))
--     OR (c.clinica = 'Motricidade Orofacial' AND e.exame IN ('Avaliação Miofuncional Orofacial', 'Avaliação de Fala'));


-- #####################################################################
-- Migração 004_permissao_equipe_ver.sql
-- #####################################################################

-- =============================================================================
-- Migração:      004_permissao_equipe_ver
-- Título:        Consultar a equipe (alunos, professores, secretaria) sem poder alterar
-- Etapa / ref.:  12.9 / R-086
-- Proposta em:   2026-11-18
-- Status:        Executada
-- Execução:      local: 2026-11-18 (dono) | produção: PENDENTE
-- Motivo:        Decisão do dono (18/11, ADR-22): os itens Alunos, Professores e Secretaria aparecem para
--                todos, exceto alunos. Professores (e secretaria) só CONSULTAM: listas e dados.
--                Cadastrar, editar, inativar e redefinir senha continuam com USUARIO_GERENCIAR
--                (coordenação — migração 001 — e secretaria — migração 002).
--                A coordenação recebe junto, pois soma o perfil PROFESSOR (RN06).
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
--                 WHERE pm.codigo = 'EQUIPE_VER';
--                DELETE FROM PERMISSOES WHERE codigo = 'EQUIPE_VER';
-- =============================================================================

USE clinica_fonoaudiologia;

-- Catálogo: os mesmos códigos de backend/src/shared/permissoes.js e frontend/src/lib/permissoes.js.
INSERT INTO PERMISSOES (codigo, modulo, descricao, usa_escopo) VALUES
  ('EQUIPE_VER', 'CADASTROS', 'Consultar professores, alunos e funcionários (sem alterar)', 0);

-- Professores e secretaria consultam; aluno não recebe.
INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM (
            SELECT 'PROFESSOR' AS perfil, 'EQUIPE_VER' AS permissao
  UNION ALL SELECT 'FUNCIONARIO', 'EQUIPE_VER'
  ) m
  JOIN PERFIS pf     ON pf.codigo = m.perfil
  JOIN PERMISSOES pm ON pm.codigo = m.permissao;


-- #####################################################################
-- Migração 005_crud_cadastros_professor_secretaria.sql
-- #####################################################################

-- =============================================================================
-- Migração:      005_crud_cadastros_professor_secretaria
-- Título:        Professores (e coordenação) e secretaria fazem o CRUD dos cadastros
-- Etapa / ref.:  12.13 / R-090
-- Proposta em:   2026-11-18
-- Status:        Executada
-- Execução:      local: 2026-11-18 (dono) | produção: PENDENTE
-- Motivo:        Decisão do dono (18/11, ADR-25): "professor, secretaria, coordenador e admin devem poder
--                realizar o CRUD para cadastro no sistema". Não existe perfil admin: a coordenação faz esse papel
--                e soma o perfil PROFESSOR (RN06), então recebe tudo o que vai para PROFESSOR.
--                  PROFESSOR:   pacientes, responsáveis, equipe, clínicas/exames, acadêmico.
--                  FUNCIONARIO: acadêmico (os demais cadastros ela já tem — matriz inicial + migração 002).
--                Agendar e registrar falta NÃO entram (não são cadastro; continuam aguardando a P1 da clínica).
--                Substitui a "consulta só" de professores da ADR-22 (EQUIPE_VER continua, sem efeito para eles).
--                NOT EXISTS: pode rodar mesmo que alguma linha já exista (sem erro de UNIQUE).
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp
--                  JOIN PERFIS pf     ON pf.id_perfil    = pp.id_perfil
--                  JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
--                 WHERE (pf.codigo = 'PROFESSOR' AND pm.codigo IN ('PACIENTE_CADASTRAR', 'RESPONSAVEL_CADASTRAR',
--                        'USUARIO_GERENCIAR', 'CLINICA_GERENCIAR', 'ACADEMICO_GERENCIAR'))
--                    OR (pf.codigo = 'FUNCIONARIO' AND pm.codigo = 'ACADEMICO_GERENCIAR');
-- =============================================================================

USE clinica_fonoaudiologia;

INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM (
            SELECT 'PROFESSOR' AS perfil, 'PACIENTE_CADASTRAR' AS permissao
  UNION ALL SELECT 'PROFESSOR',   'RESPONSAVEL_CADASTRAR'
  UNION ALL SELECT 'PROFESSOR',   'USUARIO_GERENCIAR'
  UNION ALL SELECT 'PROFESSOR',   'CLINICA_GERENCIAR'
  UNION ALL SELECT 'PROFESSOR',   'ACADEMICO_GERENCIAR'
  UNION ALL SELECT 'FUNCIONARIO', 'ACADEMICO_GERENCIAR'
  ) m
  JOIN PERFIS pf     ON pf.codigo = m.perfil
  JOIN PERMISSOES pm ON pm.codigo = m.permissao
 WHERE NOT EXISTS (
         SELECT 1 FROM PERFIS_PERMISSOES x WHERE x.id_perfil = pf.id_perfil AND x.id_permissao = pm.id_permissao
       );

-- Conferência (espera, por perfil, os códigos de cadastro):
-- SELECT pf.codigo, pm.codigo FROM PERFIS_PERMISSOES pp JOIN PERFIS pf ON pf.id_perfil = pp.id_perfil
--   JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
--  WHERE pm.codigo IN ('PACIENTE_CADASTRAR','RESPONSAVEL_CADASTRAR','USUARIO_GERENCIAR','CLINICA_GERENCIAR','ACADEMICO_GERENCIAR')
--  ORDER BY 1, 2;


-- #####################################################################
-- Migração 006_prontuario_opcional_instagram_anamnese_inativa.sql
-- #####################################################################

-- =============================================================================
-- Migração:      006_prontuario_opcional_instagram_anamnese_inativa
-- Título:        Prontuário opcional, Instagram da pessoa e anamnese inativada (com motivo)
-- Etapa / ref.:  12.15 / R-092
-- Proposta em:   2026-11-18
-- Status:        Executada
-- Execução:      local: 2026-11-18 (dono; a FK final rodou à parte, ver R-093) | produção: PENDENTE
-- Motivo:        Pedidos do dono (18/11):
--                1) "Prontuário não pode ser campo obrigatório": PACIENTES.cod_prontuario passa a aceitar NULL.
--                   O UNIQUE continua (no MySQL, vários NULL não conflitam); número repetido continua barrado.
--                2) "Adicionar o nome de usuário do Instagram": PESSOAS.instagram (sem o @), opcional.
--                   Fica em PESSOAS para servir também a responsáveis e equipe, se a clínica quiser.
--                3) Anamnese salva "somente poderá ser inativada, seguindo os princípios da rastreabilidade":
--                   nova situação INATIVO, com motivo, quem e quando. Nada é apagado; a aprovação anterior
--                   (professor e data) continua gravada, por isso a regra de aprovação passa a aceitar INATIVO
--                   com ou sem aprovação.
--                Requer MySQL 8.0.19+ (DROP CHECK).
-- Reversão:      ALTER TABLE ANAMNESES DROP FOREIGN KEY fk_anamneses_pessoas_inativacao;
--                ALTER TABLE ANAMNESES DROP CHECK chk_anamneses_situacao, DROP CHECK chk_anamneses_aprovacao,
--                  DROP CHECK chk_anamneses_inativacao;
--                ALTER TABLE ANAMNESES DROP COLUMN motivo_inativacao, DROP COLUMN id_pessoa_inativacao,
--                  DROP COLUMN data_hora_inativacao;
--                ALTER TABLE ANAMNESES ADD CONSTRAINT chk_anamneses_situacao
--                  CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
--                  ADD CONSTRAINT chk_anamneses_aprovacao CHECK (
--                       (situacao =  'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
--                    OR (situacao <> 'APROVADO' AND id_professor_aprovacao IS NULL     AND data_hora_aprovacao IS NULL));
--                  (só funciona se não houver anamnese INATIVO)
--                ALTER TABLE PESSOAS DROP COLUMN instagram;
--                ALTER TABLE PACIENTES MODIFY cod_prontuario VARCHAR(20) NOT NULL;  (só sem prontuário vazio)
-- =============================================================================

USE clinica_fonoaudiologia;

-- 1) Prontuário opcional
ALTER TABLE PACIENTES MODIFY cod_prontuario VARCHAR(20) NULL;

-- 2) Instagram (usuário sem o @; até 30 caracteres, o limite do Instagram)
ALTER TABLE PESSOAS ADD COLUMN instagram VARCHAR(30) NULL AFTER whatsapp;

-- 3) Anamnese inativada: quem, quando e por quê
ALTER TABLE ANAMNESES
  ADD COLUMN motivo_inativacao    VARCHAR(500) NULL AFTER data_hora_aprovacao,
  ADD COLUMN id_pessoa_inativacao INT          NULL AFTER motivo_inativacao,
  ADD COLUMN data_hora_inativacao DATETIME     NULL AFTER id_pessoa_inativacao;

ALTER TABLE ANAMNESES DROP CHECK chk_anamneses_situacao;
ALTER TABLE ANAMNESES DROP CHECK chk_anamneses_aprovacao;

ALTER TABLE ANAMNESES
  ADD CONSTRAINT chk_anamneses_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO', 'INATIVO')),
  -- Aprovada tem professor e data; RASCUNHO/AGUARDANDO não têm; INATIVO guarda o que tinha antes.
  ADD CONSTRAINT chk_anamneses_aprovacao CHECK (
       (situacao =  'APROVADO' AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
    OR (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO') AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)
    OR (situacao =  'INATIVO')),
  -- Inativada sempre com motivo, quem e quando; as outras situações sem esses dados.
  ADD CONSTRAINT chk_anamneses_inativacao CHECK (
       (situacao =  'INATIVO' AND motivo_inativacao IS NOT NULL AND id_pessoa_inativacao IS NOT NULL AND data_hora_inativacao IS NOT NULL)
    OR (situacao <> 'INATIVO' AND motivo_inativacao IS NULL     AND id_pessoa_inativacao IS NULL     AND data_hora_inativacao IS NULL));

-- ON UPDATE RESTRICT (não CASCADE): o MySQL não aceita coluna usada num CHECK com ação em cascata na FK
-- (erro 3823). Mesmo padrão de fk_anamneses_professores_aprovacao, cuja coluna está em chk_anamneses_aprovacao.
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pessoas_inativacao FOREIGN KEY (id_pessoa_inativacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Conferência:
-- SHOW COLUMNS FROM PACIENTES LIKE 'cod_prontuario';          -- Null = YES
-- SHOW COLUMNS FROM PESSOAS LIKE 'instagram';                 -- 1 linha
-- SHOW COLUMNS FROM ANAMNESES LIKE '%inativacao%';            -- 3 linhas


-- #####################################################################
-- Migração 007_ra_aluno_opcional.sql
-- #####################################################################

-- =============================================================================
-- Migração:      007_ra_aluno_opcional
-- Título:        RA do aluno deixa de ser obrigatório
-- Etapa / ref.:  13.9 / R-111
-- Proposta em:   2026-11-19
-- Status:        Executada
-- Execução:      local: 2026-11-19 (dono) | produção: PENDENTE
-- Motivo:        Pedido do dono (19/11): "RA do aluno não pode ser dado obrigatório" — o extensionista pode ser
--                cadastrado antes de ter o RA. O UNIQUE uk_alunos_ra continua valendo: o MySQL aceita vários NULL
--                num UNIQUE, então só RAs preenchidos precisam ser diferentes.
-- Reversão:      ALTER TABLE ALUNOS MODIFY ra VARCHAR(30) NOT NULL;  (só depois de preencher todos os RAs vazios)
-- =============================================================================

USE clinica_fonoaudiologia;

ALTER TABLE ALUNOS MODIFY ra VARCHAR(30) NULL;


-- #####################################################################
-- Migração 008_professor_agenda_e_falta.sql
-- #####################################################################

-- =============================================================================
-- Migração:      008_professor_agenda_e_falta
-- Título:        Professores (e coordenação) agendam, remarcam, cancelam e registram falta
-- Etapa / ref.:  13.9 / R-111
-- Proposta em:   2026-11-19
-- Status:        Executada
-- Execução:      local: 2026-11-19 (dono) | produção: PENDENTE
-- Motivo:        O dono perguntou (19/11) onde se agenda o paciente: o botão "Novo atendimento" existe na Agenda,
--                em Atendimentos e agora na ficha do paciente, mas só aparece para quem tem ATENDIMENTO_AGENDAR —
--                hoje só a secretaria (FUNCIONARIO). A P1 (professor agenda e registra falta?) ainda espera a clínica.
--                Esta migração libera para PROFESSOR (a coordenação soma o perfil PROFESSOR, RN06).
--                Alternativa sem SQL: Configurações → Permissões, marcar as duas permissões no perfil Professor.
--                NOT EXISTS: pode rodar mesmo que alguma linha já exista (sem erro de UNIQUE).
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp
--                  JOIN PERFIS pf     ON pf.id_perfil    = pp.id_perfil
--                  JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
--                 WHERE pf.codigo = 'PROFESSOR' AND pm.codigo IN ('ATENDIMENTO_AGENDAR', 'FALTA_REGISTRAR');
-- =============================================================================

USE clinica_fonoaudiologia;

INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM (
            SELECT 'PROFESSOR' AS perfil, 'ATENDIMENTO_AGENDAR' AS permissao
  UNION ALL SELECT 'PROFESSOR', 'FALTA_REGISTRAR'
  ) m
  JOIN PERFIS pf     ON pf.codigo = m.perfil
  JOIN PERMISSOES pm ON pm.codigo = m.permissao
 WHERE NOT EXISTS (
         SELECT 1 FROM PERFIS_PERMISSOES x WHERE x.id_perfil = pf.id_perfil AND x.id_permissao = pm.id_permissao
       );


-- #####################################################################
-- Migração 009_perfil_tecnico_configuracoes_cifradas.sql
-- #####################################################################

-- =============================================================================
-- Migração:      009_perfil_tecnico_configuracoes_cifradas
-- Título:        Perfil TECNICO (por pessoa) e configurações longas/cifradas (credenciais do Google)
-- Etapa / ref.:  13.14 / R-117
-- Proposta em:   2026-11-19
-- Status:        Executada
-- Execução:      local: 2026-11-19 (dono; o passo 5 foi refeito à parte com o e-mail de login do dono) | produção: PENDENTE
-- Motivo:        Decisão do dono (19/11, ADR-32): o responsável técnico configura o Google Drive (credenciais e trava
--                de envio real) DENTRO do sistema, sem editar o .env. Credenciais ficam no banco CIFRADAS (AES-256,
--                chave CONFIG_CHAVE só no .env). Só quem tem o perfil TECNICO vê e altera.
--                  1. CONFIGURACOES.valor vira TEXT (a chave privada da conta de serviço tem ~1.700 caracteres, e
--                     cifrada fica maior que os 1.000 de hoje).
--                  2. PESSOAS_PERFIS: perfis extras dados a uma pessoa específica (hoje perfil = categoria da
--                     pessoa; COORDENADOR é marca do professor). Não há tela para conceder: só por SQL, de propósito.
--                  3. Perfil TECNICO + permissão SISTEMA_TECNICO (reservada: a tela Permissões não concede a outros).
--                  4. VW_PERMISSOES_PESSOA passa a somar os perfis de PESSOAS_PERFIS.
--                  5. Dá o perfil TECNICO ao dono — TROQUE o e-mail de login na linha SET @email_tecnico antes de rodar.
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp JOIN PERFIS pf ON pf.id_perfil = pp.id_perfil WHERE pf.codigo = 'TECNICO';
--                DROP TABLE PESSOAS_PERFIS;  (antes: recriar a VW_PERMISSOES_PESSOA como no 01_schema.sql)
--                DELETE FROM PERMISSOES WHERE codigo = 'SISTEMA_TECNICO'; DELETE FROM PERFIS WHERE codigo = 'TECNICO';
--                (valor TEXT pode ficar; voltar a VARCHAR(1000) só se nenhuma configuração passar disso)
-- =============================================================================

USE clinica_fonoaudiologia;

-- 1. Valor das configurações sem o limite de 1.000 caracteres
ALTER TABLE CONFIGURACOES MODIFY valor TEXT NOT NULL;

-- 2. Perfis extras por pessoa
CREATE TABLE PESSOAS_PERFIS (
  id_pessoa_perfil     INT       AUTO_INCREMENT PRIMARY KEY,
  id_pessoa            INT       NOT NULL,
  id_perfil            INT       NOT NULL,
  id_pessoa_concessao  INT       NULL,       -- quem concedeu (NULL = carga por SQL)
  data_hora_concessao  DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_pessoas_perfis_pessoa_perfil UNIQUE (id_pessoa, id_perfil),
  INDEX idx_pessoas_perfis_perfil (id_perfil)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

ALTER TABLE PESSOAS_PERFIS
  ADD CONSTRAINT fk_pessoas_perfis_pessoas FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa)
    ON DELETE CASCADE ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_pessoas_perfis_perfis FOREIGN KEY (id_perfil) REFERENCES PERFIS (id_perfil)
    ON DELETE CASCADE ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_pessoas_perfis_pessoas_concessao FOREIGN KEY (id_pessoa_concessao) REFERENCES PESSOAS (id_pessoa)
    ON DELETE SET NULL ON UPDATE RESTRICT;

-- 3. Perfil e permissão do técnico
INSERT INTO PERFIS (codigo, descricao)
SELECT 'TECNICO', 'Responsável técnico pelo sistema (integrações; soma ao perfil da pessoa)'
 WHERE NOT EXISTS (SELECT 1 FROM PERFIS WHERE codigo = 'TECNICO');

INSERT INTO PERMISSOES (codigo, modulo, descricao, usa_escopo) VALUES
  ('SISTEMA_TECNICO', 'SISTEMA', 'Configurar integrações (Google Drive: credenciais e envio real) — reservada ao técnico', 0);

INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM PERFIS pf JOIN PERMISSOES pm ON pm.codigo = 'SISTEMA_TECNICO'
 WHERE pf.codigo = 'TECNICO'
   AND NOT EXISTS (SELECT 1 FROM PERFIS_PERMISSOES x WHERE x.id_perfil = pf.id_perfil AND x.id_permissao = pm.id_permissao);

-- 4. Permissões efetivas: perfil da categoria + COORDENADOR + perfis extras da pessoa
CREATE OR REPLACE VIEW VW_PERMISSOES_PESSOA AS
  SELECT l.id_pessoa, l.perfil, pm.codigo AS codigo_permissao, pp.escopo
    FROM VW_LOGINS l
    JOIN PERFIS pf             ON pf.codigo       = l.perfil
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao
   WHERE l.situacao = 'ATIVO'
  UNION
  SELECT p.id_pessoa, 'COORDENADOR', pm.codigo, pp.escopo
    FROM PROFESSORES p
    JOIN PERFIS pf             ON pf.codigo       = 'COORDENADOR'
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao
   WHERE p.coordenador = 1 AND p.situacao = 'ATIVO'
  UNION
  SELECT l.id_pessoa, pf.codigo, pm.codigo, pp.escopo
    FROM PESSOAS_PERFIS ps
    JOIN VW_LOGINS l           ON l.id_pessoa     = ps.id_pessoa AND l.situacao = 'ATIVO'
    JOIN PERFIS pf             ON pf.id_perfil    = ps.id_perfil
    JOIN PERFIS_PERMISSOES pp  ON pp.id_perfil    = pf.id_perfil
    JOIN PERMISSOES pm         ON pm.id_permissao = pp.id_permissao;

-- 5. O dono como técnico. TROQUE o e-mail abaixo pelo SEU e-mail de login no sistema antes de rodar.
SET @email_tecnico = 'SEU_EMAIL_DE_LOGIN@univale.br';

INSERT INTO PESSOAS_PERFIS (id_pessoa, id_perfil)
SELECT DISTINCT l.id_pessoa, pf.id_perfil
  FROM VW_LOGINS l
  JOIN PERFIS pf ON pf.codigo = 'TECNICO'
 WHERE l.email_login = @email_tecnico
   AND NOT EXISTS (SELECT 1 FROM PESSOAS_PERFIS x WHERE x.id_pessoa = l.id_pessoa AND x.id_perfil = pf.id_perfil);

-- Conferência: deve listar você com SISTEMA_TECNICO.
-- SELECT * FROM VW_PERMISSOES_PESSOA WHERE codigo_permissao = 'SISTEMA_TECNICO';

-- Fim. Conferência rápida:
-- SELECT COUNT(*) AS tabelas FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'clinica_fonoaudiologia';
