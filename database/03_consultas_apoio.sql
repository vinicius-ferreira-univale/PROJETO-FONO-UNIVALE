-- CLINICA DE FONOAUDIOLOGIA - UNIVALE | MODELO V9
-- Revisao estrutural do modelo v8, sem migracao de dados.
-- Executar SOMENTE em banco novo/vazio. Nao executar sobre producao.
-- Alvo principal: MySQL 8.0.16+; validar compatibilidade antes de usar MariaDB.
-- Configurar utf8mb4, InnoDB e timezone no servidor/ambiente.
-- Tabelas em maiusculas, PK INT simples, FKs adicionadas via ALTER TABLE.
-- A API continua responsavel pelas regras de autorizacao, transicoes
-- de estados, registros historicos e validacao dos formularios.

CREATE DATABASE IF NOT EXISTS clinica_fonoaudiologia;
USE clinica_fonoaudiologia;

-- 1. TABELAS

CREATE TABLE PESSOAS (
  id_pessoa        INT AUTO_INCREMENT PRIMARY KEY,
  tipo_pessoa      VARCHAR(20)  NOT NULL,
  nome_completo    VARCHAR(100) NOT NULL,
  cpf              CHAR(11)     NULL,
  data_nascimento  DATE         NULL,
  email            VARCHAR(100) NULL,      -- contato pessoal (não é login)
  telefone         VARCHAR(20)  NULL,
  whatsapp         VARCHAR(20)  NULL,
  data_cadastro    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_pessoas_id_tipo  UNIQUE (id_pessoa, tipo_pessoa),
  CONSTRAINT uk_pessoas_cpf_tipo UNIQUE (cpf, tipo_pessoa),
  CONSTRAINT chk_pessoas_cpf CHECK (cpf IS NULL OR CHAR_LENGTH(cpf) = 11),
  CONSTRAINT chk_pessoas_tipo
    CHECK (tipo_pessoa IN ('PROFESSOR', 'ALUNO', 'FUNCIONARIO', 'PACIENTE', 'RESPONSAVEL'))
);

CREATE TABLE PROFESSORES (
  id_professor          INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa             INT          NOT NULL,
  tipo_pessoa           VARCHAR(20)  NOT NULL DEFAULT 'PROFESSOR',
  registro_crfa         VARCHAR(20)  NULL,
  coordenador           TINYINT(1)   NOT NULL DEFAULT 0,   -- Q4 = a
  email_login           VARCHAR(100) NOT NULL,
  senha_hash            VARCHAR(255) NOT NULL,
  ultimo_acesso         DATETIME     NULL,
  situacao              VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_professores_pessoa UNIQUE (id_pessoa),
  CONSTRAINT uk_professores_login  UNIQUE (email_login),

  CONSTRAINT chk_professores_tipo CHECK (tipo_pessoa = 'PROFESSOR'),
  CONSTRAINT chk_professores_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
);

CREATE TABLE ALUNOS (
  id_aluno              INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa             INT          NOT NULL,
  tipo_pessoa           VARCHAR(20)  NOT NULL DEFAULT 'ALUNO',
  ra                    VARCHAR(30)  NOT NULL,
  email_login           VARCHAR(100) NOT NULL,
  senha_hash            VARCHAR(255) NOT NULL,
  ultimo_acesso         DATETIME     NULL,
  situacao              VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_alunos_pessoa UNIQUE (id_pessoa),
  CONSTRAINT uk_alunos_ra     UNIQUE (ra),
  CONSTRAINT uk_alunos_login  UNIQUE (email_login),

  CONSTRAINT chk_alunos_tipo CHECK (tipo_pessoa = 'ALUNO'),
  CONSTRAINT chk_alunos_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
);

CREATE TABLE FUNCIONARIOS (
  id_funcionario        INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa             INT          NOT NULL,
  tipo_pessoa           VARCHAR(20)  NOT NULL DEFAULT 'FUNCIONARIO',
  cargo                 VARCHAR(50)  NOT NULL,      -- ex.: SECRETÁRIA
  email_login           VARCHAR(100) NOT NULL,
  senha_hash            VARCHAR(255) NOT NULL,
  ultimo_acesso         DATETIME     NULL,
  situacao              VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_funcionarios_pessoa UNIQUE (id_pessoa),
  CONSTRAINT uk_funcionarios_login  UNIQUE (email_login),

  CONSTRAINT chk_funcionarios_tipo CHECK (tipo_pessoa = 'FUNCIONARIO'),
  CONSTRAINT chk_funcionarios_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
);

CREATE TABLE PACIENTES (
  id_paciente              INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa                INT          NOT NULL,
  tipo_pessoa              VARCHAR(20)  NOT NULL DEFAULT 'PACIENTE',
  cod_prontuario           VARCHAR(20)  NOT NULL,
  local_fisico_prontuario  VARCHAR(200) NULL,
  cns                      CHAR(15)     NULL,   -- Cartão Nacional de Saúde (opcional)
  situacao                 VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_pacientes_pessoa     UNIQUE (id_pessoa),
  CONSTRAINT uk_pacientes_prontuario UNIQUE (cod_prontuario),
  CONSTRAINT uk_pacientes_cns        UNIQUE (cns),

  CONSTRAINT chk_pacientes_tipo CHECK (tipo_pessoa = 'PACIENTE'),
  CONSTRAINT chk_pacientes_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'ALTA', 'DESLIGADO', 'ARQUIVADO'))
);

CREATE TABLE RESPONSAVEIS (
  id_responsavel  INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa       INT          NOT NULL,
  tipo_pessoa     VARCHAR(20)  NOT NULL DEFAULT 'RESPONSAVEL',
  situacao        VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_responsaveis_pessoa UNIQUE (id_pessoa),

  CONSTRAINT chk_responsaveis_tipo CHECK (tipo_pessoa = 'RESPONSAVEL'),
  CONSTRAINT chk_responsaveis_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

CREATE TABLE RESPONSAVEIS_PACIENTES (
  id_responsavel_paciente INT AUTO_INCREMENT PRIMARY KEY,
  id_responsavel  INT          NOT NULL,
  id_paciente     INT          NOT NULL,
  grau_parentesco VARCHAR(50)  NULL,
  observacoes     VARCHAR(500) NULL,

  CONSTRAINT uk_responsaveis_pacientes UNIQUE (id_responsavel, id_paciente),
  INDEX idx_resp_pac_paciente (id_paciente)
);

CREATE TABLE PERIODOS_LETIVOS (
  id_periodo_letivo INT AUTO_INCREMENT PRIMARY KEY,
  periodo       VARCHAR(20) NOT NULL,
  data_inicial  DATE        NOT NULL,
  data_final    DATE        NOT NULL,
  situacao      VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_periodo_letivo_periodo UNIQUE (periodo),
  CONSTRAINT chk_periodo_letivo_datas CHECK (data_final >= data_inicial),
  CONSTRAINT chk_periodo_letivo_situacao
    CHECK (situacao IN ('ATIVO', 'ENCERRADO', 'CANCELADO'))
);

CREATE TABLE GRUPOS (
  id_grupo  INT AUTO_INCREMENT PRIMARY KEY,
  grupo     VARCHAR(50) NOT NULL,
  situacao  VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_grupo_nome UNIQUE (grupo),
  CONSTRAINT chk_grupo_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

CREATE TABLE MATRICULAS (
id_matricula          INT  AUTO_INCREMENT PRIMARY KEY,
  id_grupo              INT  NOT NULL,
  id_aluno              INT  NOT NULL,
  id_periodo_letivo     INT  NOT NULL,
  data_matricula_inicio DATE NOT NULL,
  data_matricula_final  DATE NULL,
  situacao              VARCHAR(20) NOT NULL DEFAULT 'ATIVA',
  aluno_ativo INT GENERATED ALWAYS AS
    (CASE WHEN situacao = 'ATIVA' THEN id_aluno END) STORED,

  CONSTRAINT uk_matricula_um_grupo_ativo UNIQUE (aluno_ativo, id_periodo_letivo),
  INDEX idx_matricula_grupo (id_grupo),
  INDEX idx_matricula_aluno (id_aluno),
  INDEX idx_matricula_periodo_letivo (id_periodo_letivo),

  CONSTRAINT chk_matricula_datas
    CHECK (data_matricula_final IS NULL OR data_matricula_final >= data_matricula_inicio),
  CONSTRAINT chk_matricula_situacao
    CHECK (situacao IN ('ATIVA', 'ENCERRADA', 'CANCELADA', 'TRANCADA'))
);

CREATE TABLE CLINICAS (
  id_clinica INT AUTO_INCREMENT PRIMARY KEY,
  clinica    VARCHAR(50) NOT NULL,
  situacao   VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_clinicas_clinica UNIQUE (clinica),
  CONSTRAINT chk_clinicas_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

CREATE TABLE PACIENTES_ALUNOS (
  id_paciente_aluno   INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente         INT          NOT NULL,
  id_aluno            INT          NOT NULL,
  data_inicio         DATE         NOT NULL,
  data_fim            DATE         NULL,
  responsavel_atual   TINYINT(1)   NOT NULL DEFAULT 1,
  motivo_alteracao    VARCHAR(500) NULL,     -- ex.: aluno formou
  id_pessoa_registro  INT          NOT NULL, -- usuário que registrou
  data_registro       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  paciente_atual INT GENERATED ALWAYS AS
    (CASE WHEN responsavel_atual = 1 THEN id_paciente END) STORED,

  CONSTRAINT uk_pacientes_alunos_um_atual UNIQUE (paciente_atual),
  INDEX idx_pac_alu_paciente (id_paciente),
  INDEX idx_pac_alu_aluno (id_aluno),

  CONSTRAINT chk_pac_alu_datas
    CHECK (data_fim IS NULL OR data_fim >= data_inicio),
  CONSTRAINT chk_pac_alu_atual_sem_fim
    CHECK (responsavel_atual = 0 OR data_fim IS NULL),
  CONSTRAINT chk_pac_alu_fim CHECK (responsavel_atual <> 0 OR data_fim IS NOT NULL)
);

CREATE TABLE PACIENTES_SITUACOES_HISTORICO (
  id_paciente_situacao_historico INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente         INT          NOT NULL,
  situacao_anterior   VARCHAR(20)  NOT NULL,
  situacao_nova       VARCHAR(20)  NOT NULL,
  motivo              VARCHAR(500) NOT NULL,
  id_pessoa_registro  INT          NOT NULL,
  data_hora           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_pac_sit_hist_paciente (id_paciente)
);

CREATE TABLE ATENDIMENTOS (
  id_atendimento          INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente             INT          NOT NULL,
  data_hora_agendada      DATETIME     NOT NULL,
  data_hora_atendimento   DATETIME     NULL,
  situacao                VARCHAR(20)  NOT NULL DEFAULT 'AGENDADO',
  falta_justificada       TINYINT(1)   NULL,   -- só quando situacao = FALTOU
  justificativa_situacao  VARCHAR(500) NULL,   -- motivo da falta/cancelamento
  id_pessoa_situacao      INT          NULL,   -- quem registrou falta/cancelamento
  data_hora_situacao      DATETIME     NULL,

  CONSTRAINT uk_atendimentos_id_paciente UNIQUE (id_atendimento, id_paciente),
  INDEX idx_atendimentos_paciente (id_paciente),
  INDEX idx_atendimentos_data_hora_agendada (data_hora_agendada),

  CONSTRAINT chk_atendimentos_situacao
    CHECK (situacao IN ('AGENDADO', 'REALIZADO', 'CANCELADO', 'FALTOU', 'REMARCADO')),
  CONSTRAINT chk_atendimentos_falta
    CHECK ((situacao = 'FALTOU') = (falta_justificada IS NOT NULL))
);

CREATE TABLE ATENDIMENTOS_CLINICAS (
  id_atendimento_clinica INT AUTO_INCREMENT PRIMARY KEY,
  id_clinica     INT          NOT NULL,
  id_atendimento INT          NOT NULL,
  observacoes    VARCHAR(500) NULL,

  CONSTRAINT uk_atendimentos_clinicas UNIQUE (id_atendimento, id_clinica),
  INDEX idx_atend_clinicas_clinica (id_clinica)
);

CREATE TABLE ATENDIMENTOS_PARTICIPANTES (
  id_atendimento_participante INT AUTO_INCREMENT PRIMARY KEY,
  id_atendimento      INT          NOT NULL,
  id_aluno            INT          NULL,
  id_professor        INT          NULL,
  tipo_participacao   VARCHAR(20)  NOT NULL,
  autor_evolucao      TINYINT(1)   NOT NULL DEFAULT 0,
  observacoes         VARCHAR(500) NULL,

  responsavel_unico INT GENERATED ALWAYS AS
    (CASE WHEN tipo_participacao = 'SUPERVISIONOU' THEN id_atendimento END) STORED,

  CONSTRAINT uk_atend_part_um_responsavel UNIQUE (responsavel_unico),
  CONSTRAINT uk_atend_part_aluno     UNIQUE (id_atendimento, id_aluno),
  CONSTRAINT uk_atend_part_professor UNIQUE (id_atendimento, id_professor),
  INDEX idx_atend_part_aluno (id_aluno),
  INDEX idx_atend_part_professor (id_professor),

  CONSTRAINT chk_atend_part_xor
    CHECK ((id_aluno IS NULL) <> (id_professor IS NULL)),
  CONSTRAINT chk_atend_part_tipo
    CHECK (tipo_participacao IN ('EXECUTOU', 'ACOMPANHOU', 'SUPERVISIONOU')),
  CONSTRAINT chk_atend_part_supervisao
    CHECK (tipo_participacao <> 'SUPERVISIONOU' OR id_professor IS NOT NULL)
);

CREATE TABLE EVOLUCOES (
  id_evolucao                 INT AUTO_INCREMENT PRIMARY KEY,
  id_atendimento              INT          NOT NULL,
  texto                       TEXT         NOT NULL,
  situacao                    VARCHAR(25)  NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao           INT          NOT NULL,   -- aluno ou professor
  data_hora_criacao           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_pessoa_ultima_alteracao  INT          NULL,
  data_hora_ultima_alteracao  DATETIME     NULL,
  id_professor_aprovacao      INT          NULL,
  data_hora_aprovacao         DATETIME     NULL,

  CONSTRAINT uk_evolucoes_atendimento UNIQUE (id_atendimento),
  INDEX idx_evolucoes_situacao (situacao),

  CONSTRAINT chk_evolucoes_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_evolucoes_aprovacao CHECK (
      (situacao IN ('APROVADO') AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
      OR (situacao NOT IN ('APROVADO') AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)
    )
);

CREATE TABLE EVOLUCOES_HISTORICO (
  id_evolucao_historico INT AUTO_INCREMENT PRIMARY KEY,
  id_evolucao           INT      NOT NULL,
  texto_anterior        TEXT     NOT NULL,
  id_pessoa_alteracao   INT      NOT NULL,
  data_hora_alteracao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_evol_hist_evolucao (id_evolucao)
);

CREATE TABLE MODELOS_TEXTO (
  id_modelo_texto    INT AUTO_INCREMENT PRIMARY KEY,
  nome_botao         VARCHAR(50) NOT NULL,
  texto              TEXT        NOT NULL,
  ordem              INT         NOT NULL DEFAULT 0,
  situacao           VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
  id_pessoa_criacao  INT         NOT NULL,
  data_criacao       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_modelos_texto_botao UNIQUE (nome_botao),

  CONSTRAINT chk_modelos_texto_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
);

CREATE TABLE PTGS (
  id_ptg                      INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente                 INT          NOT NULL,
  data_avaliacao              DATE         NULL,
  hipotese_diagnostica        VARCHAR(500) NULL,
  alteracoes                  TEXT         NULL,
  objetivos_especificos       TEXT         NULL,
  estrategias                 TEXT         NULL,
  situacao                    VARCHAR(25)  NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao           INT          NOT NULL,   -- aluno ou professor
  data_hora_criacao           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_pessoa_ultima_alteracao  INT          NULL,
  data_hora_ultima_alteracao  DATETIME     NULL,
  id_professor_aprovacao      INT          NULL,
  data_hora_aprovacao         DATETIME     NULL,

  CONSTRAINT uk_ptgs_paciente UNIQUE (id_paciente),
  INDEX idx_ptgs_situacao (situacao),

  CONSTRAINT chk_ptgs_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_ptgs_aprovacao CHECK (
      (situacao IN ('APROVADO') AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
      OR (situacao NOT IN ('APROVADO') AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)
    )
);

CREATE TABLE PTDS (
  id_ptd                      INT AUTO_INCREMENT PRIMARY KEY,
  id_atendimento              INT          NOT NULL,
  diagnostico_fonoaudiologico VARCHAR(500) NULL,
  alteracoes                  TEXT         NULL,
  objetivos_especificos       TEXT         NULL,
  estrategias                 TEXT         NULL,
  resultado                   TEXT         NULL,   -- preenchido após o atendimento
  referencias                 TEXT         NULL,
  situacao                    VARCHAR(25)  NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao           INT          NOT NULL,   -- aluno ou professor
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
      (situacao IN ('APROVADO', 'CONCLUIDO') AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
      OR (situacao NOT IN ('APROVADO', 'CONCLUIDO') AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)
    ),
  CONSTRAINT chk_ptds_fases
    CHECK ((situacao <> 'APROVADO'  OR resultado IS NULL)
       AND (situacao <> 'CONCLUIDO' OR resultado IS NOT NULL))
);

CREATE TABLE CONFIGURACOES (
  id_configuracao INT AUTO_INCREMENT PRIMARY KEY,
  chave                 VARCHAR(100) NOT NULL,
  valor                 VARCHAR(1000) NOT NULL,
  descricao             VARCHAR(255) NULL,
  id_pessoa_alteracao   INT          NULL,
  data_hora_alteracao   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_configuracoes_chave UNIQUE (chave)
);

CREATE TABLE ATENDIMENTOS_PASTAS_DRIVE (
  id_atendimento_pasta_drive INT AUTO_INCREMENT PRIMARY KEY,
  id_atendimento      INT          NOT NULL,
  id_paciente         INT          NOT NULL,
  sequencia           INT          NOT NULL,
  drive_folder_id     VARCHAR(100) NOT NULL,
  drive_folder_url    VARCHAR(500) NOT NULL,
  nome_pasta          VARCHAR(255) NOT NULL,
  id_pessoa_criacao   INT          NOT NULL,   -- quem fez o 1º envio
  data_hora_criacao   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_pastas_drive_folder UNIQUE (drive_folder_id),
  CONSTRAINT uk_pastas_drive_atendimento UNIQUE (id_atendimento),
  CONSTRAINT uk_pastas_drive_sequencia   UNIQUE (id_paciente, sequencia)
);

CREATE TABLE NOTIFICACOES (
  id_notificacao  INT AUTO_INCREMENT PRIMARY KEY,
  tipo_evento     VARCHAR(50)  NOT NULL,   -- ex.: PTD_CRIADO
  mensagem        VARCHAR(255) NOT NULL,
  tabela_ref      VARCHAR(50)  NULL,       -- registro de origem
  perfil_destino  VARCHAR(20)  NULL,
  id_ref          INT          NULL,
  id_pessoa_autor INT          NOT NULL,
  data_hora       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_notificacoes_data (data_hora),
  CONSTRAINT chk_notificacoes_perfil
    CHECK (perfil_destino IS NULL
           OR perfil_destino IN ('PROFESSOR', 'ALUNO', 'FUNCIONARIO'))
);

CREATE TABLE NOTIFICACOES_LEITURAS (
  id_notificacao_leitura INT AUTO_INCREMENT PRIMARY KEY,
id_notificacao     INT      NOT NULL,
  id_pessoa          INT      NOT NULL,
  data_hora_leitura  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_notificacoes_leituras_composta UNIQUE (id_notificacao, id_pessoa),
  INDEX idx_notif_leit_pessoa (id_pessoa)
);

CREATE TABLE LOGS_AUDITORIA (
  id_log_auditoria INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa     INT          NULL,
  acao          VARCHAR(20)  NOT NULL,   -- INSERT/UPDATE/DELETE/LOGIN/VIEW
  tabela        VARCHAR(50)  NOT NULL,
  id_registro   INT          NULL,
  dados_antes   JSON         NULL,
  dados_depois  JSON         NULL,
  ip            VARCHAR(45)  NULL,
  data_hora     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_logs_tabela_registro (tabela, id_registro),
  INDEX idx_logs_pessoa (id_pessoa)
);

CREATE TABLE ANAMNESES (
  id_anamnese                 INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente                 INT          NOT NULL,
  id_atendimento              INT          NULL,      -- opcional
  tipo_formulario             VARCHAR(40)  NOT NULL,
  versao_formulario           VARCHAR(10)  NOT NULL,  -- versão do esquema no front-end
  data_avaliacao              DATE         NOT NULL,
  queixa_principal            TEXT         NULL,      -- comum aos 4 formulários
  encaminhado_por             VARCHAR(255) NULL,      -- comum aos 4 formulários
  respostas                   JSON         NOT NULL,
  situacao                    VARCHAR(25)  NOT NULL DEFAULT 'RASCUNHO',
  id_pessoa_criacao           INT          NOT NULL,   -- aluno ou professor
  data_hora_criacao           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_pessoa_ultima_alteracao  INT          NULL,
  data_hora_ultima_alteracao  DATETIME     NULL,
  id_professor_aprovacao      INT          NULL,
  data_hora_aprovacao         DATETIME     NULL,

  INDEX idx_anamneses_paciente (id_paciente),
  INDEX idx_anamneses_tipo (tipo_formulario),
  INDEX idx_anamneses_situacao (situacao),

  CONSTRAINT chk_anamneses_tipo CHECK (tipo_formulario IN (
    'TRIAGEM_INFANTIL_MO',          -- Anamnese/Triagem Infantil (+ escrita/leitura)
    'TRIAGEM_ADULTO',               -- Anamnese Adulto + Triagem
    'ANAMNESE_VOCAL',               -- Clínica de Voz
    'ANAMNESE_LINGUAGEM_INFANTIL'   -- Clínica de Linguagem Infantil
  )),
  CONSTRAINT chk_anamneses_json CHECK (JSON_VALID(respostas)),
  CONSTRAINT chk_anamneses_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_anamneses_aprovacao CHECK (
      (situacao IN ('APROVADO') AND id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)
      OR (situacao NOT IN ('APROVADO') AND id_professor_aprovacao IS NULL AND data_hora_aprovacao IS NULL)
    )
);

CREATE TABLE PERFIS (
  id_perfil INT AUTO_INCREMENT PRIMARY KEY,
  codigo     VARCHAR(20) NOT NULL,
  descricao  VARCHAR(100) NOT NULL,
  CONSTRAINT uk_perfis_codigo UNIQUE (codigo)
);

CREATE TABLE PERMISSOES (
  id_permissao INT AUTO_INCREMENT PRIMARY KEY,
  codigo     VARCHAR(50) NOT NULL,
  modulo     VARCHAR(30)  NOT NULL,
  descricao  VARCHAR(255) NOT NULL,
  usa_escopo TINYINT(1)   NOT NULL DEFAULT 0  -- 1 = ação sobre paciente (TODOS/VINCULADOS),
  CONSTRAINT uk_permissoes_codigo UNIQUE (codigo)
);

CREATE TABLE PERFIS_PERMISSOES (
  id_perfil_permissao INT AUTO_INCREMENT PRIMARY KEY,
  perfil               VARCHAR(20) NOT NULL,
  codigo_permissao     VARCHAR(50) NOT NULL,
  escopo               VARCHAR(20) NOT NULL DEFAULT 'TODOS',
  id_pessoa_alteracao  INT         NULL,
  data_hora_alteracao  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
                                   ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uk_perfis_permissoes_composta UNIQUE (perfil, codigo_permissao),

  CONSTRAINT chk_perf_perm_escopo CHECK (escopo IN ('TODOS', 'VINCULADOS'))
);

-- 2. RELACIONAMENTOS

ALTER TABLE PROFESSORES ADD CONSTRAINT fk_professores_pessoas FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES PESSOAS (id_pessoa, tipo_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ALUNOS ADD CONSTRAINT fk_alunos_pessoas FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES PESSOAS (id_pessoa, tipo_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE FUNCIONARIOS ADD CONSTRAINT fk_funcionarios_pessoas FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES PESSOAS (id_pessoa, tipo_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PACIENTES ADD CONSTRAINT fk_pacientes_pessoas FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES PESSOAS (id_pessoa, tipo_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE RESPONSAVEIS ADD CONSTRAINT fk_responsaveis_pessoas FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES PESSOAS (id_pessoa, tipo_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE RESPONSAVEIS_PACIENTES ADD CONSTRAINT fk_resp_pac_responsaveis FOREIGN KEY (id_responsavel) REFERENCES RESPONSAVEIS (id_responsavel) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE RESPONSAVEIS_PACIENTES ADD CONSTRAINT fk_resp_pac_pacientes FOREIGN KEY (id_paciente) REFERENCES PACIENTES (id_paciente) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE MATRICULAS ADD CONSTRAINT fk_matricula_grupo FOREIGN KEY (id_grupo) REFERENCES GRUPOS (id_grupo) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE MATRICULAS ADD CONSTRAINT fk_matricula_alunos FOREIGN KEY (id_aluno) REFERENCES ALUNOS (id_aluno) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE MATRICULAS ADD CONSTRAINT fk_matricula_periodo_letivo FOREIGN KEY (id_periodo_letivo) REFERENCES PERIODOS_LETIVOS (id_periodo_letivo) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PACIENTES_ALUNOS ADD CONSTRAINT fk_pac_alu_pacientes FOREIGN KEY (id_paciente) REFERENCES PACIENTES (id_paciente) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PACIENTES_ALUNOS ADD CONSTRAINT fk_pac_alu_alunos FOREIGN KEY (id_aluno) REFERENCES ALUNOS (id_aluno) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PACIENTES_ALUNOS ADD CONSTRAINT fk_pac_alu_pessoa_registro FOREIGN KEY (id_pessoa_registro) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PACIENTES_SITUACOES_HISTORICO ADD CONSTRAINT fk_pac_sit_hist_pacientes FOREIGN KEY (id_paciente) REFERENCES PACIENTES (id_paciente) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE PACIENTES_SITUACOES_HISTORICO ADD CONSTRAINT fk_pac_sit_hist_pessoa FOREIGN KEY (id_pessoa_registro) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS ADD CONSTRAINT fk_atendimentos_pacientes FOREIGN KEY (id_paciente) REFERENCES PACIENTES (id_paciente) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS ADD CONSTRAINT fk_atendimentos_pessoa_situacao FOREIGN KEY (id_pessoa_situacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS_CLINICAS ADD CONSTRAINT fk_atend_clinicas_clinicas FOREIGN KEY (id_clinica) REFERENCES CLINICAS (id_clinica) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS_CLINICAS ADD CONSTRAINT fk_atend_clinicas_atendimentos FOREIGN KEY (id_atendimento) REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS_PARTICIPANTES ADD CONSTRAINT fk_atend_part_atendimentos FOREIGN KEY (id_atendimento) REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ATENDIMENTOS_PARTICIPANTES ADD CONSTRAINT fk_atend_part_alunos FOREIGN KEY (id_aluno) REFERENCES ALUNOS (id_aluno) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ATENDIMENTOS_PARTICIPANTES ADD CONSTRAINT fk_atend_part_professores FOREIGN KEY (id_professor) REFERENCES PROFESSORES (id_professor) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_atendimentos FOREIGN KEY (id_atendimento) REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_pessoa_criacao FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_pessoa_alteracao FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES ADD CONSTRAINT fk_evolucoes_professor_aprovacao FOREIGN KEY (id_professor_aprovacao) REFERENCES PROFESSORES (id_professor) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE EVOLUCOES_HISTORICO ADD CONSTRAINT fk_evol_hist_evolucoes FOREIGN KEY (id_evolucao) REFERENCES EVOLUCOES (id_evolucao) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE EVOLUCOES_HISTORICO ADD CONSTRAINT fk_evol_hist_pessoa FOREIGN KEY (id_pessoa_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE MODELOS_TEXTO ADD CONSTRAINT fk_modelos_texto_pessoa FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_pacientes FOREIGN KEY (id_paciente) REFERENCES PACIENTES (id_paciente) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_pessoa_criacao FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_pessoa_alteracao FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTGS ADD CONSTRAINT fk_ptgs_professor_aprovacao FOREIGN KEY (id_professor_aprovacao) REFERENCES PROFESSORES (id_professor) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_atendimentos FOREIGN KEY (id_atendimento) REFERENCES ATENDIMENTOS (id_atendimento) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_pessoa_criacao FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_pessoa_alteracao FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE PTDS ADD CONSTRAINT fk_ptds_professor_aprovacao FOREIGN KEY (id_professor_aprovacao) REFERENCES PROFESSORES (id_professor) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE CONFIGURACOES ADD CONSTRAINT fk_configuracoes_pessoa FOREIGN KEY (id_pessoa_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE ATENDIMENTOS_PASTAS_DRIVE ADD CONSTRAINT fk_pastas_drive_atendimentos FOREIGN KEY (id_atendimento, id_paciente) REFERENCES ATENDIMENTOS (id_atendimento, id_paciente) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ATENDIMENTOS_PASTAS_DRIVE ADD CONSTRAINT fk_pastas_drive_pessoa FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE NOTIFICACOES ADD CONSTRAINT fk_notificacoes_pessoa FOREIGN KEY (id_pessoa_autor) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE NOTIFICACOES_LEITURAS ADD CONSTRAINT fk_notif_leit_notificacoes FOREIGN KEY (id_notificacao) REFERENCES NOTIFICACOES (id_notificacao) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE NOTIFICACOES_LEITURAS ADD CONSTRAINT fk_notif_leit_pessoas FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE LOGS_AUDITORIA ADD CONSTRAINT fk_logs_pessoa FOREIGN KEY (id_pessoa) REFERENCES PESSOAS (id_pessoa) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pacientes FOREIGN KEY (id_paciente) REFERENCES PACIENTES (id_paciente) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pessoa_criacao FOREIGN KEY (id_pessoa_criacao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_pessoa_alteracao FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_professor_aprovacao FOREIGN KEY (id_professor_aprovacao) REFERENCES PROFESSORES (id_professor) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE ANAMNESES ADD CONSTRAINT fk_anamneses_atendimentos FOREIGN KEY (id_atendimento, id_paciente) REFERENCES ATENDIMENTOS (id_atendimento, id_paciente) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE PERFIS_PERMISSOES ADD CONSTRAINT fk_perf_perm_perfis FOREIGN KEY (perfil) REFERENCES PERFIS (codigo) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE PERFIS_PERMISSOES ADD CONSTRAINT fk_perf_perm_permissoes FOREIGN KEY (codigo_permissao) REFERENCES PERMISSOES (codigo) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE PERFIS_PERMISSOES ADD CONSTRAINT fk_perf_perm_pessoa FOREIGN KEY (id_pessoa_alteracao) REFERENCES PESSOAS (id_pessoa) ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. VIEWS

CREATE VIEW VW_LOGINS AS
  SELECT 'PROFESSOR' AS perfil, p.id_pessoa, p.id_professor AS id_categoria,
         p.email_login, p.senha_hash, p.situacao
    FROM PROFESSORES p
  UNION ALL
  SELECT 'ALUNO', a.id_pessoa, a.id_aluno,
         a.email_login, a.senha_hash, a.situacao
    FROM ALUNOS a
  UNION ALL
  SELECT 'FUNCIONARIO', f.id_pessoa, f.id_funcionario,
         f.email_login, f.senha_hash, f.situacao
    FROM FUNCIONARIOS f;

CREATE VIEW VW_ACESSO_ALUNO_PACIENTE AS
  SELECT pa.id_aluno, pa.id_paciente, 'RESPONSAVEL' AS origem_acesso
    FROM PACIENTES_ALUNOS pa
  UNION
  SELECT ap.id_aluno, a.id_paciente, 'PARTICIPANTE'
    FROM ATENDIMENTOS_PARTICIPANTES ap
    JOIN ATENDIMENTOS a ON a.id_atendimento = ap.id_atendimento
   WHERE ap.id_aluno IS NOT NULL;

CREATE VIEW VW_PERMISSOES_PESSOA AS
  SELECT l.id_pessoa, l.perfil, pp.codigo_permissao, pp.escopo
    FROM VW_LOGINS l
    JOIN PERFIS_PERMISSOES pp ON pp.perfil = l.perfil
   WHERE l.situacao = 'ATIVO'
  UNION
  SELECT p.id_pessoa, 'COORDENADOR', pp.codigo_permissao, pp.escopo
    FROM PROFESSORES p
    JOIN PERFIS_PERMISSOES pp ON pp.perfil = 'COORDENADOR'
   WHERE p.coordenador = 1 AND p.situacao = 'ATIVO';

-- 4. CARGA INICIAL

INSERT INTO PERFIS (codigo, descricao) VALUES
  ('PROFESSOR',   'Professor supervisor'),
  ('COORDENADOR', 'Professor coordenador (soma ao perfil PROFESSOR)'),
  ('ALUNO',       'Aluno extensionista'),
  ('FUNCIONARIO', 'Secretaria e demais colaboradores');

INSERT INTO PERMISSOES (codigo, modulo, descricao, usa_escopo) VALUES
  ('PACIENTE_VER',               'PACIENTES',    'Ver paciente e seu histórico',              1),
  ('PACIENTE_CADASTRAR',         'PACIENTES',    'Cadastrar/editar paciente',                 0),
  ('RESPONSAVEL_CADASTRAR',      'PACIENTES',    'Cadastrar/editar responsável',              0),
  ('ALUNO_RESPONSAVEL_TROCAR',   'PACIENTES',    'Definir/trocar o aluno responsável',        0),
  ('ATENDIMENTO_AGENDAR',        'ATENDIMENTOS', 'Agendar, remarcar e cancelar atendimento',  0),
  ('FALTA_REGISTRAR',            'ATENDIMENTOS', 'Registrar falta do paciente',               0),
  ('EQUIPE_GERENCIAR',           'ATENDIMENTOS', 'Montar a equipe do atendimento',            1),
  ('DOCUMENTO_LER',              'DOCUMENTOS',   'Ler evolução, PTD, PTG e anamnese',         1),
  ('DOCUMENTO_EDITAR',           'DOCUMENTOS',   'Preencher/alterar documentos clínicos',     1),
  ('DOCUMENTO_APROVAR',          'DOCUMENTOS',   'Aprovar documentos clínicos',               1),
  ('MIDIA_ENVIAR',               'DOCUMENTOS',   'Enviar mídias para o Drive',                1),
  ('MODELO_TEXTO_GERENCIAR',     'SISTEMA',      'Criar/editar modelos de texto',             0),
  ('CONFIGURACAO_GERENCIAR',     'SISTEMA',      'Alterar configurações (pasta do Drive)',    0),
  ('PERMISSAO_GERENCIAR',        'SISTEMA',      'Alterar esta tabela de permissões',         0),
  ('RELATORIO_VER',              'RELATORIOS',   'Ver relatórios e dashboard (faltas etc.)',  0);

INSERT INTO PERFIS_PERMISSOES (perfil, codigo_permissao, escopo) VALUES
  -- Secretária
  ('FUNCIONARIO', 'PACIENTE_VER',            'TODOS'),
  ('FUNCIONARIO', 'PACIENTE_CADASTRAR',      'TODOS'),
  ('FUNCIONARIO', 'RESPONSAVEL_CADASTRAR',   'TODOS'),
  ('FUNCIONARIO', 'ATENDIMENTO_AGENDAR',     'TODOS'),
  ('FUNCIONARIO', 'FALTA_REGISTRAR',         'TODOS'),
  ('FUNCIONARIO', 'DOCUMENTO_LER',           'TODOS'),
  -- Professor (coordenadora tem as mesmas)
  ('PROFESSOR',   'PACIENTE_VER',            'TODOS'),
  ('PROFESSOR',   'ALUNO_RESPONSAVEL_TROCAR','TODOS'),
  ('PROFESSOR',   'EQUIPE_GERENCIAR',        'TODOS'),
  ('PROFESSOR',   'DOCUMENTO_LER',           'TODOS'),
  ('PROFESSOR',   'DOCUMENTO_EDITAR',        'TODOS'),
  ('PROFESSOR',   'DOCUMENTO_APROVAR',       'TODOS'),
  ('PROFESSOR',   'MIDIA_ENVIAR',            'TODOS'),
  ('PROFESSOR',   'MODELO_TEXTO_GERENCIAR',  'TODOS'),
  ('PROFESSOR',   'CONFIGURACAO_GERENCIAR',  'TODOS'),
  ('PROFESSOR',   'RELATORIO_VER',           'TODOS'),
  -- Aluno: só pacientes com interação
  ('ALUNO',       'PACIENTE_VER',            'VINCULADOS'),
  ('ALUNO',       'DOCUMENTO_LER',           'VINCULADOS'),
  ('ALUNO',       'DOCUMENTO_EDITAR',        'VINCULADOS'),
  ('ALUNO',       'MIDIA_ENVIAR',            'VINCULADOS'),
  ('ALUNO',       'MODELO_TEXTO_GERENCIAR',  'TODOS'),
  -- Coordenador: quem administra as permissões [a confirmar]
  ('COORDENADOR', 'PERMISSAO_GERENCIAR',     'TODOS');

-- PONTOS A CONFIRMAR COM A CLINICA / EQUIPE DE DESENVOLVIMENTO:
-- 1. Identidade de login unica entre categorias (na v8 era unica por subtipo).
-- 2. Exclusao fisica de registros clinicos e politica de retencao LGPD.
-- 3. Regras de transicao PTD (APROVADO/CONCLUIDO) e revisoes posteriores.
-- 4. Exigencia de subtipo para toda linha em PESSOAS (a FK nao garante totalidade).
-- 5. Visao de permissoes: escopo efetivo TODOS prevalece sobre VINCULADOS na API.
-- 6. Indices e desempenho apos consultas reais e volume representativo.
-- 7. Sem seed de usuarios, senhas ou pacientes; somente catalogo de permissoes.
