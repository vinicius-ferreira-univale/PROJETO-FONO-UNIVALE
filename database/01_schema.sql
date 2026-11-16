-- =====================================================================
-- Clínica de Fonoaudiologia — UNIVALE
-- Modelo v8 (v7 + permissões configuráveis por perfil)
--
-- REGRA DE APROVAÇÃO (vale para EVOLUÇÃO, PTD, PTG e ANAMNESE):
--   * Aluno preenche e altera. Ao salvar como final, o documento fica
--     AGUARDANDO_APROVACAO. Se o aluno alterar um documento já aprovado,
--     ele VOLTA para AGUARDANDO_APROVACAO.
--   * Professor preenche, altera e aprova.
--   * O banco garante que só um PROFESSOR consta como aprovador
--     (FK para professores) e que não há aprovação sem aprovador e data.
--     Quem pode clicar em cada botão é verificado na API.
--
-- Contém SOMENTE o que já foi confirmado.
-- Itens marcados com  [PENDENTE]  aguardam respostas da professora
-- coordenadora e NÃO devem ser completados por suposição.
--
-- Alvo: MySQL 8.0.16+ (CHECK constraints ativos) / MariaDB 10.5+
-- =====================================================================

CREATE DATABASE IF NOT EXISTS clinica_fonoaudiologia
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE clinica_fonoaudiologia;

SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW  IF EXISTS vw_logins;
DROP VIEW  IF EXISTS vw_acesso_aluno_paciente;
DROP VIEW  IF EXISTS vw_permissoes_pessoa;
DROP TABLE IF EXISTS perfis_permissoes;
DROP TABLE IF EXISTS permissoes;
DROP TABLE IF EXISTS perfis;
DROP TABLE IF EXISTS logs_auditoria;
DROP TABLE IF EXISTS notificacoes_leituras;
DROP TABLE IF EXISTS notificacoes;
DROP TABLE IF EXISTS atendimentos_pastas_drive;
DROP TABLE IF EXISTS atendimentos_exames;   -- removida na v4
DROP TABLE IF EXISTS configuracoes;
DROP TABLE IF EXISTS anamneses;
DROP TABLE IF EXISTS ptds;
DROP TABLE IF EXISTS ptgs;
DROP TABLE IF EXISTS evolucoes_historico;
DROP TABLE IF EXISTS evolucoes;
DROP TABLE IF EXISTS modelos_texto;
DROP TABLE IF EXISTS atendimentos_participantes;
DROP TABLE IF EXISTS atendimentos_clinicas;
DROP TABLE IF EXISTS atendimentos;
DROP TABLE IF EXISTS pacientes_situacoes_historico;
DROP TABLE IF EXISTS pacientes_alunos;
DROP TABLE IF EXISTS responsaveis_pacientes;
DROP TABLE IF EXISTS matricula;
DROP TABLE IF EXISTS clinicas_exames;       -- removida na v4
DROP TABLE IF EXISTS exames;                -- removida na v4
DROP TABLE IF EXISTS clinicas;
DROP TABLE IF EXISTS grupo;
DROP TABLE IF EXISTS periodo_letivo;
DROP TABLE IF EXISTS responsaveis;
DROP TABLE IF EXISTS pacientes;
DROP TABLE IF EXISTS funcionarios;
DROP TABLE IF EXISTS alunos;
DROP TABLE IF EXISTS professores;
DROP TABLE IF EXISTS pessoas;
-- tabelas do modelo v1 que deixam de existir
DROP TABLE IF EXISTS matricula_atendimentos;
DROP TABLE IF EXISTS professores_atendimentos;
DROP TABLE IF EXISTS usuarios;

SET FOREIGN_KEY_CHECKS = 1;


-- =====================================================================
-- 1. GENERALIZAÇÃO: PESSOAS — especialização DISJUNTA (Q1 = b)
--    Cada pessoa pertence a exatamente UMA categoria, gravada em
--    pessoas.tipo_pessoa. Cada subtipo repete o tipo (fixo por CHECK) e
--    referencia (id_pessoa, tipo_pessoa): o banco impede que a mesma
--    pessoa seja, p. ex., aluno e paciente.
--    Consequência: aluna que também é paciente ganha OUTRO cadastro,
--    então o CPF é único por categoria, não no sistema todo.
--    Obs.: MySQL proíbe CASCADE em FK cujas colunas aparecem em CHECK,
--    por isso ON UPDATE RESTRICT nas FKs de subtipo.
-- =====================================================================

CREATE TABLE pessoas (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Credenciais ficam SOMENTE nos subtipos que acessam o sistema
-- (professor, aluno, funcionário). Paciente não tem coluna de senha.
CREATE TABLE professores (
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

  CONSTRAINT fk_professores_pessoas
    FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES pessoas (id_pessoa, tipo_pessoa)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_professores_tipo CHECK (tipo_pessoa = 'PROFESSOR'),
  CONSTRAINT chk_professores_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE alunos (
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

  CONSTRAINT fk_alunos_pessoas
    FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES pessoas (id_pessoa, tipo_pessoa)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_alunos_tipo CHECK (tipo_pessoa = 'ALUNO'),
  CONSTRAINT chk_alunos_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Q3 = a: secretária (e demais colaboradores) com login.
CREATE TABLE funcionarios (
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

  CONSTRAINT fk_funcionarios_pessoas
    FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES pessoas (id_pessoa, tipo_pessoa)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_funcionarios_tipo CHECK (tipo_pessoa = 'FUNCIONARIO'),
  CONSTRAINT chk_funcionarios_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE pacientes (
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

  CONSTRAINT fk_pacientes_pessoas
    FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES pessoas (id_pessoa, tipo_pessoa)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_pacientes_tipo CHECK (tipo_pessoa = 'PACIENTE'),
  -- DESLIGADO = perda do tratamento (p. ex. por faltas), sempre manual
  CONSTRAINT chk_pacientes_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'ALTA', 'DESLIGADO', 'ARQUIVADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Visão única para autenticação (o perfil vem da tabela de origem).
CREATE VIEW vw_logins AS
  SELECT 'PROFESSOR' AS perfil, p.id_pessoa, p.id_professor AS id_categoria,
         p.email_login, p.senha_hash, p.situacao
    FROM professores p
  UNION ALL
  SELECT 'ALUNO', a.id_pessoa, a.id_aluno,
         a.email_login, a.senha_hash, a.situacao
    FROM alunos a
  UNION ALL
  SELECT 'FUNCIONARIO', f.id_pessoa, f.id_funcionario,
         f.email_login, f.senha_hash, f.situacao
    FROM funcionarios f;


-- =====================================================================
-- 2. RESPONSÁVEIS — subtipo de PESSOAS (Q2 = a)
--    Nome, CPF e WhatsApp ficam em PESSOAS. Como a especialização é
--    disjunta, um professor que seja pai de paciente tem outro cadastro.
--    Q17: paciente (inclusive adulto) pode ter 0..N responsáveis; não há
--    responsável "principal". O informante da anamnese é só texto no
--    formulário, não precisa estar cadastrado.
-- =====================================================================

CREATE TABLE responsaveis (
  id_responsavel  INT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa       INT          NOT NULL,
  tipo_pessoa     VARCHAR(20)  NOT NULL DEFAULT 'RESPONSAVEL',
  situacao        VARCHAR(20)  NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_responsaveis_pessoa UNIQUE (id_pessoa),

  CONSTRAINT fk_responsaveis_pessoas
    FOREIGN KEY (id_pessoa, tipo_pessoa) REFERENCES pessoas (id_pessoa, tipo_pessoa)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_responsaveis_tipo CHECK (tipo_pessoa = 'RESPONSAVEL'),
  CONSTRAINT chk_responsaveis_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE responsaveis_pacientes (
  id_responsavel_paciente INT AUTO_INCREMENT PRIMARY KEY,
  id_responsavel  INT          NOT NULL,
  id_paciente     INT          NOT NULL,
  grau_parentesco VARCHAR(50)  NULL,
  observacoes     VARCHAR(255) NULL,

  CONSTRAINT uk_responsaveis_pacientes UNIQUE (id_responsavel, id_paciente),
  INDEX idx_resp_pac_paciente (id_paciente),

  CONSTRAINT fk_resp_pac_responsaveis
    FOREIGN KEY (id_responsavel) REFERENCES responsaveis (id_responsavel)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_resp_pac_pacientes
    FOREIGN KEY (id_paciente) REFERENCES pacientes (id_paciente)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 3. ORGANIZAÇÃO ACADÊMICA (grupos são só organizacionais, sem permissão)
-- =====================================================================

CREATE TABLE periodo_letivo (
  id_periodo_letivo INT AUTO_INCREMENT PRIMARY KEY,
  periodo       VARCHAR(20) NOT NULL,
  data_inicial  DATE        NOT NULL,
  data_final    DATE        NOT NULL,
  situacao      VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_periodo_letivo_periodo UNIQUE (periodo),
  CONSTRAINT chk_periodo_letivo_datas CHECK (data_final >= data_inicial),
  CONSTRAINT chk_periodo_letivo_situacao
    CHECK (situacao IN ('ATIVO', 'ENCERRADO', 'CANCELADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE grupo (
  id_grupo  INT AUTO_INCREMENT PRIMARY KEY,
  grupo     VARCHAR(50) NOT NULL,
  situacao  VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_grupo_nome UNIQUE (grupo),
  CONSTRAINT chk_grupo_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE matricula (
  id_matricula          INT  AUTO_INCREMENT PRIMARY KEY,
  id_grupo              INT  NOT NULL,
  id_aluno              INT  NOT NULL,
  id_periodo_letivo     INT  NOT NULL,
  data_matricula_inicio DATE NOT NULL,
  data_matricula_final  DATE NULL,
  situacao              VARCHAR(20) NOT NULL DEFAULT 'ATIVA',

  -- Q18: um único grupo ATIVO por aluno por período. Na troca de grupo,
  -- a matrícula antiga é ENCERRADA (com data final) e uma nova é criada.
  -- (O UNIQUE grupo+aluno+período da v3 saiu, para permitir que o aluno
  -- volte a um grupo em que já esteve no mesmo período.)
  aluno_ativo INT GENERATED ALWAYS AS
    (CASE WHEN situacao = 'ATIVA' THEN id_aluno END) STORED,

  CONSTRAINT uk_matricula_um_grupo_ativo UNIQUE (aluno_ativo, id_periodo_letivo),
  INDEX idx_matricula_grupo (id_grupo),
  INDEX idx_matricula_aluno (id_aluno),
  INDEX idx_matricula_periodo_letivo (id_periodo_letivo),

  CONSTRAINT fk_matricula_grupo
    FOREIGN KEY (id_grupo) REFERENCES grupo (id_grupo)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  -- RESTRICT: coluna base de coluna gerada não aceita CASCADE no MySQL
  CONSTRAINT fk_matricula_alunos
    FOREIGN KEY (id_aluno) REFERENCES alunos (id_aluno)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_matricula_periodo_letivo
    FOREIGN KEY (id_periodo_letivo) REFERENCES periodo_letivo (id_periodo_letivo)
    ON DELETE RESTRICT ON UPDATE CASCADE,

  CONSTRAINT chk_matricula_datas
    CHECK (data_matricula_final IS NULL OR data_matricula_final >= data_matricula_inicio),
  CONSTRAINT chk_matricula_situacao
    CHECK (situacao IN ('ATIVA', 'ENCERRADA', 'CANCELADA', 'TRANCADA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 4. CLÍNICAS (Q8/Q13: o que a clínica chama de "exame" é a própria
--    clínica — Voz, Linguagem Infantil, Motricidade Orofacial, ...).
--    EXAMES, CLINICAS_EXAMES e ATENDIMENTOS_EXAMES foram removidas.
--    Exames externos trazidos pelo paciente ficam só na anamnese.
-- =====================================================================

CREATE TABLE clinicas (
  id_clinica INT AUTO_INCREMENT PRIMARY KEY,
  clinica    VARCHAR(50) NOT NULL,
  situacao   VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_clinicas_clinica UNIQUE (clinica),
  CONSTRAINT chk_clinicas_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 5. PACIENTE ↔ ALUNO RESPONSÁVEL (com histórico)
--    1 aluno responsável atual por paciente (regra da reunião).
--    A responsabilidade clínica de cada consulta fica no ATENDIMENTO:
--    1 professor responsável (SUPERVISIONOU) + alunos participantes.
--    Ao trocar o responsável, o vínculo atual é encerrado e o novo vale.
--    Obs.: MySQL proíbe CASCADE em FK de coluna base de coluna gerada.
-- =====================================================================

CREATE TABLE pacientes_alunos (
  id_paciente_aluno   INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente         INT          NOT NULL,
  id_aluno            INT          NOT NULL,
  data_inicio         DATE         NOT NULL,
  data_fim            DATE         NULL,
  responsavel_atual   TINYINT(1)   NOT NULL DEFAULT 1,
  motivo_alteracao    VARCHAR(255) NULL,     -- ex.: aluno formou
  id_pessoa_registro  INT          NOT NULL, -- usuário que registrou
  data_registro       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  paciente_atual INT GENERATED ALWAYS AS
    (CASE WHEN responsavel_atual = 1 THEN id_paciente END) STORED,

  CONSTRAINT uk_pacientes_alunos_um_atual UNIQUE (paciente_atual),
  INDEX idx_pac_alu_paciente (id_paciente),
  INDEX idx_pac_alu_aluno (id_aluno),

  CONSTRAINT fk_pac_alu_pacientes
    FOREIGN KEY (id_paciente) REFERENCES pacientes (id_paciente)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_pac_alu_alunos
    FOREIGN KEY (id_aluno) REFERENCES alunos (id_aluno)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_pac_alu_pessoa_registro
    FOREIGN KEY (id_pessoa_registro) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_pac_alu_datas
    CHECK (data_fim IS NULL OR data_fim >= data_inicio),
  CONSTRAINT chk_pac_alu_atual_sem_fim
    CHECK (responsavel_atual = 0 OR data_fim IS NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Histórico de mudanças de situação do paciente
-- (ex.: desligamento manual após 3 faltas: quem, quando e por quê).
CREATE TABLE pacientes_situacoes_historico (
  id_historico        INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente         INT          NOT NULL,
  situacao_anterior   VARCHAR(20)  NOT NULL,
  situacao_nova       VARCHAR(20)  NOT NULL,
  motivo              VARCHAR(500) NOT NULL,
  id_pessoa_registro  INT          NOT NULL,
  data_hora           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_pac_sit_hist_paciente (id_paciente),

  CONSTRAINT fk_pac_sit_hist_pacientes
    FOREIGN KEY (id_paciente) REFERENCES pacientes (id_paciente)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pac_sit_hist_pessoa
    FOREIGN KEY (id_pessoa_registro) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 6. ATENDIMENTOS
--    Faltas: registradas manualmente pelo usuário, uma a uma.
--    Q12: o limite de faltas é regra interna com exceções. O sistema só
--    MOSTRA as faltas (relatório/dashboard, filtrando por período ou
--    datas); a decisão de desligar é sempre da clínica.
-- =====================================================================

CREATE TABLE atendimentos (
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

  CONSTRAINT fk_atendimentos_pacientes
    FOREIGN KEY (id_paciente) REFERENCES pacientes (id_paciente)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_atendimentos_pessoa_situacao
    FOREIGN KEY (id_pessoa_situacao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,

  CONSTRAINT chk_atendimentos_situacao
    CHECK (situacao IN ('AGENDADO', 'REALIZADO', 'CANCELADO', 'FALTOU', 'REMARCADO')),
  CONSTRAINT chk_atendimentos_falta
    CHECK ((situacao = 'FALTOU') = (falta_justificada IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Q8: um atendimento pode envolver várias clínicas ("exames").
CREATE TABLE atendimentos_clinicas (
  id_atendimento_clinica INT AUTO_INCREMENT PRIMARY KEY,
  id_clinica     INT          NOT NULL,
  id_atendimento INT          NOT NULL,
  observacoes    VARCHAR(500) NULL,

  CONSTRAINT uk_atendimentos_clinicas UNIQUE (id_atendimento, id_clinica),
  INDEX idx_atend_clinicas_clinica (id_clinica),

  CONSTRAINT fk_atend_clinicas_clinicas
    FOREIGN KEY (id_clinica) REFERENCES clinicas (id_clinica)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_atend_clinicas_atendimentos
    FOREIGN KEY (id_atendimento) REFERENCES atendimentos (id_atendimento)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Equipe livre do atendimento: alunos e/ou professores, N por atendimento.
-- Substitui PROFESSORES_ATENDIMENTOS e MATRICULA_ATENDIMENTOS.
-- Cada linha é OU um aluno OU um professor (paciente nunca entra aqui).
-- Obs.: MySQL proíbe ações referenciais em colunas usadas em CHECK,
-- por isso ON UPDATE/DELETE RESTRICT em id_aluno/id_professor.
CREATE TABLE atendimentos_participantes (
  id_participante     INT AUTO_INCREMENT PRIMARY KEY,
  id_atendimento      INT          NOT NULL,
  id_aluno            INT          NULL,
  id_professor        INT          NULL,
  -- Q6 = C: EXECUTOU / ACOMPANHOU / SUPERVISIONOU (só professor).
  -- SUPERVISIONOU = professor responsável pela consulta: no máximo 1 por
  -- atendimento (garantido abaixo); "pelo menos 1" é regra da aplicação
  -- ao finalizar o atendimento.
  -- A ligação é pelo ID (id_aluno / id_professor), nunca pelo nome:
  -- homônimos são distinguidos na tela por nome + RA.
  tipo_participacao   VARCHAR(20)  NOT NULL,
  autor_evolucao      TINYINT(1)   NOT NULL DEFAULT 0,
  observacoes         VARCHAR(255) NULL,

  responsavel_unico INT GENERATED ALWAYS AS
    (CASE WHEN tipo_participacao = 'SUPERVISIONOU' THEN id_atendimento END) STORED,

  CONSTRAINT uk_atend_part_um_responsavel UNIQUE (responsavel_unico),
  CONSTRAINT uk_atend_part_aluno     UNIQUE (id_atendimento, id_aluno),
  CONSTRAINT uk_atend_part_professor UNIQUE (id_atendimento, id_professor),
  INDEX idx_atend_part_aluno (id_aluno),
  INDEX idx_atend_part_professor (id_professor),

  CONSTRAINT fk_atend_part_atendimentos
    FOREIGN KEY (id_atendimento) REFERENCES atendimentos (id_atendimento)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_atend_part_alunos
    FOREIGN KEY (id_aluno) REFERENCES alunos (id_aluno)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_atend_part_professores
    FOREIGN KEY (id_professor) REFERENCES professores (id_professor)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_atend_part_xor
    CHECK ((id_aluno IS NULL) <> (id_professor IS NULL)),
  CONSTRAINT chk_atend_part_tipo
    CHECK (tipo_participacao IN ('EXECUTOU', 'ACOMPANHOU', 'SUPERVISIONOU')),
  CONSTRAINT chk_atend_part_supervisao
    CHECK (tipo_participacao <> 'SUPERVISIONOU' OR id_professor IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 7. EVOLUÇÃO (1 por atendimento, obrigatória — inclusive cancelado/falta)
--    Autores = participantes com autor_evolucao = 1.
--    Obrigatoriedade garantida na aplicação (não há como o banco exigir
--    a existência de uma linha filha).
--    Folha de evolução oficial: PACIENTE, Nº PRONT., DATA/HORA, EVOLUÇÃO.
--    Paciente/prontuário vêm do atendimento; data/hora do atendimento;
--    a folha impressa é a lista cronológica das evoluções do paciente.
--    Não há campos adicionais.
-- =====================================================================

CREATE TABLE evolucoes (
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

  CONSTRAINT fk_evolucoes_atendimentos
    FOREIGN KEY (id_atendimento) REFERENCES atendimentos (id_atendimento)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_evolucoes_pessoa_criacao
    FOREIGN KEY (id_pessoa_criacao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_evolucoes_pessoa_alteracao
    FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_evolucoes_professor_aprovacao
    FOREIGN KEY (id_professor_aprovacao) REFERENCES professores (id_professor)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_evolucoes_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_evolucoes_aprovacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO')
           OR (id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Q10 = a: uma evolução vigente por atendimento + versões anteriores.
-- A aplicação grava aqui o texto ANTES de cada alteração.
CREATE TABLE evolucoes_historico (
  id_evolucao_historico INT AUTO_INCREMENT PRIMARY KEY,
  id_evolucao           INT      NOT NULL,
  texto_anterior        TEXT     NOT NULL,
  id_pessoa_alteracao   INT      NOT NULL,
  data_hora_alteracao   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_evol_hist_evolucao (id_evolucao),

  CONSTRAINT fk_evol_hist_evolucoes
    FOREIGN KEY (id_evolucao) REFERENCES evolucoes (id_evolucao)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_evol_hist_pessoa
    FOREIGN KEY (id_pessoa_alteracao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Botões de texto-padrão na tela da evolução (gerados dinamicamente).
-- Inclui os de cancelamento/falta ("CANCELADO", "FALTOU"...).
CREATE TABLE modelos_texto (
  id_modelo          INT AUTO_INCREMENT PRIMARY KEY,
  nome_botao         VARCHAR(50) NOT NULL,
  texto              TEXT        NOT NULL,
  ordem              INT         NOT NULL DEFAULT 0,
  situacao           VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
  id_pessoa_criacao  INT         NOT NULL,
  data_criacao       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_modelos_texto_botao UNIQUE (nome_botao),

  CONSTRAINT fk_modelos_texto_pessoa
    FOREIGN KEY (id_pessoa_criacao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,

  CONSTRAINT chk_modelos_texto_situacao CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 8. PLANEJAMENTO TERAPÊUTICO
--
-- 8.1 PTG — Planejamento Terapêutico GERAL (formulário MODELO_PTG)
--     1 por paciente, aprovado pelo professor; elaborado a partir dos
--     PTDs (a aplicação pode sugerir alterações/objetivos já usados).
--     Itens numerados e cruzados ("1 e 2. ...") → colunas TEXT.
-- =====================================================================

CREATE TABLE ptgs (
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

  CONSTRAINT fk_ptgs_pacientes
    FOREIGN KEY (id_paciente) REFERENCES pacientes (id_paciente)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_ptgs_pessoa_criacao
    FOREIGN KEY (id_pessoa_criacao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_ptgs_pessoa_alteracao
    FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_ptgs_professor_aprovacao
    FOREIGN KEY (id_professor_aprovacao) REFERENCES professores (id_professor)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_ptgs_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_ptgs_aprovacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO')
           OR (id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 8.2 PTD — Planejamento Terapêutico DIÁRIO (formulário MODELO_PTD)
--     1 por atendimento, obrigatório antes do atendimento (Q11).
--     Colunas do formulário: DATA (= data do atendimento), ALTERAÇÃO(ÕES),
--     OBJETIVO ESPECÍFICO, ESTRATÉGIA, RESULTADO + Referências.
--     Fluxo: aluno planeja → AGUARDANDO_APROVACAO → professor aprova
--     (APROVADO) → após o atendimento o aluno preenche RESULTADO →
--     AGUARDANDO_APROVACAO → professor aprova (CONCLUIDO).
--     Q7 = b: o revisor pode ser outro professor que não o do atendimento.
--     Q11: o sistema NÃO bloqueia o atendimento sem PTD aprovado; apenas
--     mostra o PTD como pendente, que pode ser completado depois.
-- =====================================================================

CREATE TABLE ptds (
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

  CONSTRAINT fk_ptds_atendimentos
    FOREIGN KEY (id_atendimento) REFERENCES atendimentos (id_atendimento)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_ptds_pessoa_criacao
    FOREIGN KEY (id_pessoa_criacao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_ptds_pessoa_alteracao
    FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_ptds_professor_aprovacao
    FOREIGN KEY (id_professor_aprovacao) REFERENCES professores (id_professor)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_ptds_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO', 'CONCLUIDO')),
  CONSTRAINT chk_ptds_aprovacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO')
           OR (id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL)),
  -- APROVADO  = planejamento aprovado, ainda sem resultado
  -- CONCLUIDO = resultado preenchido E aprovado pelo professor
  CONSTRAINT chk_ptds_fases
    CHECK ((situacao <> 'APROVADO'  OR resultado IS NULL)
       AND (situacao <> 'CONCLUIDO' OR resultado IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 9. CONFIGURAÇÕES DO SISTEMA (chave/valor)
--    Ex.: drive_pasta_raiz_id = pasta do Drive da clínica, definida pelo
--    administrador na tela de configurações.
--    Credenciais da API do Google NÃO ficam no banco (variáveis de
--    ambiente / cofre de segredos do servidor).
-- =====================================================================

CREATE TABLE configuracoes (
  chave                 VARCHAR(100) PRIMARY KEY,
  valor                 VARCHAR(1000) NOT NULL,
  descricao             VARCHAR(255) NULL,
  id_pessoa_alteracao   INT          NULL,
  data_hora_alteracao   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_configuracoes_pessoa
    FOREIGN KEY (id_pessoa_alteracao) REFERENCES pessoas (id_pessoa)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 10. MÍDIAS NO GOOGLE DRIVE — o banco guarda só a pasta criada.
--     1 pasta por atendimento, reaproveitada a cada envio, criada na pasta
--     raiz configurada (tabela configuracoes).
--     Nome: <sequência>_<data>_<nomepaciente>, em que a sequência é
--     incremental POR PACIENTE (1ª, 2ª, 3ª consulta com mídia…), formando
--     a linha do tempo do tratamento. A aplicação calcula MAX+1 dentro de
--     uma transação; o UNIQUE (id_paciente, sequencia) impede duplicidade.
--     id_paciente é conferido contra o atendimento pela FK composta.
-- =====================================================================

CREATE TABLE atendimentos_pastas_drive (
  id_pasta_drive      INT AUTO_INCREMENT PRIMARY KEY,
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
  CONSTRAINT uk_pastas_drive_sequencia   UNIQUE (id_paciente, sequencia),

  CONSTRAINT fk_pastas_drive_atendimentos
    FOREIGN KEY (id_atendimento, id_paciente)
    REFERENCES atendimentos (id_atendimento, id_paciente)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_pastas_drive_pessoa
    FOREIGN KEY (id_pessoa_criacao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 11. NOTIFICAÇÕES (quadro geral ou por perfil; o acesso ao registro depende da
--     permissão). NOTIFICACOES_LEITURAS só serve para o ícone de "novo"
--     por usuário: sem linha = não lida.
-- =====================================================================

CREATE TABLE notificacoes (
  id_notificacao  INT AUTO_INCREMENT PRIMARY KEY,
  tipo_evento     VARCHAR(50)  NOT NULL,   -- ex.: PTD_CRIADO
  mensagem        VARCHAR(255) NOT NULL,
  tabela_ref      VARCHAR(50)  NULL,       -- registro de origem
  -- Q16: NULL = quadro geral (todos). Preenchido = só aquele perfil.
  perfil_destino  VARCHAR(20)  NULL,
  id_ref          INT          NULL,
  id_pessoa_autor INT          NOT NULL,
  data_hora       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_notificacoes_data (data_hora),
  CONSTRAINT chk_notificacoes_perfil
    CHECK (perfil_destino IS NULL
           OR perfil_destino IN ('PROFESSOR', 'ALUNO', 'FUNCIONARIO')),

  CONSTRAINT fk_notificacoes_pessoa
    FOREIGN KEY (id_pessoa_autor) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE notificacoes_leituras (
  id_notificacao     INT      NOT NULL,
  id_pessoa          INT      NOT NULL,
  data_hora_leitura  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id_notificacao, id_pessoa),
  INDEX idx_notif_leit_pessoa (id_pessoa),

  CONSTRAINT fk_notif_leit_notificacoes
    FOREIGN KEY (id_notificacao) REFERENCES notificacoes (id_notificacao)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_notif_leit_pessoas
    FOREIGN KEY (id_pessoa) REFERENCES pessoas (id_pessoa)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 12. AUDITORIA (LGPD — dados de saúde)
-- =====================================================================

CREATE TABLE logs_auditoria (
  id_log        BIGINT AUTO_INCREMENT PRIMARY KEY,
  id_pessoa     INT          NULL,
  acao          VARCHAR(20)  NOT NULL,   -- INSERT/UPDATE/DELETE/LOGIN/VIEW
  tabela        VARCHAR(50)  NOT NULL,
  id_registro   INT          NULL,
  dados_antes   JSON         NULL,
  dados_depois  JSON         NULL,
  ip            VARCHAR(45)  NULL,
  data_hora     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_logs_tabela_registro (tabela, id_registro),
  INDEX idx_logs_pessoa (id_pessoa),

  CONSTRAINT fk_logs_pessoa
    FOREIGN KEY (id_pessoa) REFERENCES pessoas (id_pessoa)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 13. ANAMNESES E TRIAGENS — formulários ESTÁTICOS, com respostas em JSON
--     Quatro formulários fixos, com 30 a mais de 200 itens cada
--     (o de Linguagem Infantil tem 26 seções). Uma coluna por pergunta
--     geraria tabelas com centenas de colunas.
--     Decisão: a ESTRUTURA de cada formulário fica no código do front-end
--     (arquivo de esquema versionado, não editável pelo usuário — continua
--     não sendo um criador de formulários dinâmico). O banco guarda as
--     respostas em JSON + os campos comuns a todos como colunas, para
--     buscas e relatórios.
--     Q15: pelo menos 1 por paciente, podendo repetir (ex.: criança
--     reavaliada) — 1:N sem restrição. O vínculo com o atendimento em que
--     foi feita é opcional.
-- =====================================================================

CREATE TABLE anamneses (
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

  CONSTRAINT fk_anamneses_pacientes
    FOREIGN KEY (id_paciente) REFERENCES pacientes (id_paciente)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_anamneses_atendimentos
    FOREIGN KEY (id_atendimento) REFERENCES atendimentos (id_atendimento)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_anamneses_pessoa_criacao
    FOREIGN KEY (id_pessoa_criacao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_anamneses_pessoa_alteracao
    FOREIGN KEY (id_pessoa_ultima_alteracao) REFERENCES pessoas (id_pessoa)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_anamneses_professor_aprovacao
    FOREIGN KEY (id_professor_aprovacao) REFERENCES professores (id_professor)
    ON DELETE RESTRICT ON UPDATE RESTRICT,

  CONSTRAINT chk_anamneses_tipo CHECK (tipo_formulario IN (
    'TRIAGEM_INFANTIL_MO',          -- Anamnese/Triagem Infantil (+ escrita/leitura)
    'TRIAGEM_ADULTO',               -- Anamnese Adulto + Triagem
    'ANAMNESE_VOCAL',               -- Clínica de Voz
    'ANAMNESE_LINGUAGEM_INFANTIL'   -- Clínica de Linguagem Infantil
  )),
  CONSTRAINT chk_anamneses_json CHECK (JSON_VALID(respostas)),
  CONSTRAINT chk_anamneses_situacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO', 'APROVADO')),
  CONSTRAINT chk_anamneses_aprovacao
    CHECK (situacao IN ('RASCUNHO', 'AGUARDANDO_APROVACAO')
           OR (id_professor_aprovacao IS NOT NULL AND data_hora_aprovacao IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- 14. REGRA DE ACESSO DO ALUNO AOS PACIENTES
--     O aluno só vê os pacientes com quem teve interação:
--       * é ou já foi o aluno responsável (pacientes_alunos, com histórico), ou
--       * participou de algum atendimento (executou ou acompanhou).
--     Com o acesso, vê todo o histórico do paciente e pode colaborar nos
--     documentos (sem aprovar). Professores e funcionários veem todos.
--     A API filtra as consultas do aluno por esta view.
-- =====================================================================

CREATE VIEW vw_acesso_aluno_paciente AS
  SELECT pa.id_aluno, pa.id_paciente, 'RESPONSAVEL' AS origem_acesso
    FROM pacientes_alunos pa
  UNION
  SELECT ap.id_aluno, a.id_paciente, 'PARTICIPANTE'
    FROM atendimentos_participantes ap
    JOIN atendimentos a ON a.id_atendimento = ap.id_atendimento
   WHERE ap.id_aluno IS NOT NULL;


-- =====================================================================
-- 15. PERMISSÕES CONFIGURÁVEIS POR PERFIL
--     PERFIS ............ tipos de usuário (PROFESSOR, ALUNO, FUNCIONARIO)
--                         + COORDENADOR, que SOMA permissões ao professor
--                         que tem coordenador = 1.
--     PERMISSOES ........ catálogo de ações do sistema (código fixo, usado
--                         pela API; novas ações entram junto com o código).
--     PERFIS_PERMISSOES . o que cada perfil pode fazer, e com que alcance:
--                         TODOS = qualquer paciente;
--                         VINCULADOS = só pacientes de vw_acesso_aluno_paciente.
--     Sem linha = sem permissão (negado por padrão).
--     Regras estruturais continuam no banco e NÃO são configuráveis
--     (ex.: só professor pode constar como aprovador de documento).
-- =====================================================================

CREATE TABLE perfis (
  codigo     VARCHAR(20)  PRIMARY KEY,
  descricao  VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE permissoes (
  codigo     VARCHAR(50)  PRIMARY KEY,
  modulo     VARCHAR(30)  NOT NULL,
  descricao  VARCHAR(255) NOT NULL,
  usa_escopo TINYINT(1)   NOT NULL DEFAULT 0  -- 1 = ação sobre paciente (TODOS/VINCULADOS)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE perfis_permissoes (
  perfil               VARCHAR(20) NOT NULL,
  codigo_permissao     VARCHAR(50) NOT NULL,
  escopo               VARCHAR(20) NOT NULL DEFAULT 'TODOS',
  id_pessoa_alteracao  INT         NULL,
  data_hora_alteracao  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
                                   ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (perfil, codigo_permissao),

  CONSTRAINT fk_perf_perm_perfis
    FOREIGN KEY (perfil) REFERENCES perfis (codigo)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_perf_perm_permissoes
    FOREIGN KEY (codigo_permissao) REFERENCES permissoes (codigo)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_perf_perm_pessoa
    FOREIGN KEY (id_pessoa_alteracao) REFERENCES pessoas (id_pessoa)
    ON DELETE SET NULL ON UPDATE CASCADE,

  CONSTRAINT chk_perf_perm_escopo CHECK (escopo IN ('TODOS', 'VINCULADOS'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Permissões efetivas de cada pessoa com login (perfil + COORDENADOR).
-- A API carrega isto no login; se o mesmo código vier com TODOS e
-- VINCULADOS, vale o mais amplo (TODOS).
CREATE VIEW vw_permissoes_pessoa AS
  SELECT l.id_pessoa, l.perfil, pp.codigo_permissao, pp.escopo
    FROM vw_logins l
    JOIN perfis_permissoes pp ON pp.perfil = l.perfil
   WHERE l.situacao = 'ATIVO'
  UNION
  SELECT p.id_pessoa, 'COORDENADOR', pp.codigo_permissao, pp.escopo
    FROM professores p
    JOIN perfis_permissoes pp ON pp.perfil = 'COORDENADOR'
   WHERE p.coordenador = 1 AND p.situacao = 'ATIVO';


-- ---------------------------------------------------------------------
-- Carga inicial: matriz confirmada em 12/11/2026.
-- Itens ainda "a confirmar" NÃO foram carregados (ficam negados);
-- basta inserir a linha quando a clínica decidir.
-- ---------------------------------------------------------------------
INSERT INTO perfis (codigo, descricao) VALUES
  ('PROFESSOR',   'Professor supervisor'),
  ('COORDENADOR', 'Professor coordenador (soma ao perfil PROFESSOR)'),
  ('ALUNO',       'Aluno extensionista'),
  ('FUNCIONARIO', 'Secretaria e demais colaboradores');

INSERT INTO permissoes (codigo, modulo, descricao, usa_escopo) VALUES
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

INSERT INTO perfis_permissoes (perfil, codigo_permissao, escopo) VALUES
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


-- =====================================================================
-- CONSULTA DE APOIO: faltas não justificadas do paciente no período
-- (para relatório/dashboard; a decisão de desligar é da clínica)
-- =====================================================================
-- SELECT pl.periodo, COUNT(*) AS faltas_nao_justificadas
--   FROM atendimentos a
--   JOIN periodo_letivo pl
--     ON DATE(a.data_hora_agendada) BETWEEN pl.data_inicial AND pl.data_final
--  WHERE a.id_paciente = ?
--    AND a.situacao = 'FALTOU'
--    AND a.falta_justificada = 0
--    AND pl.id_periodo_letivo = ?
--  GROUP BY pl.periodo;
