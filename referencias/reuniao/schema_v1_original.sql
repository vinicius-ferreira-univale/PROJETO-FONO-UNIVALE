CREATE DATABASE IF NOT EXISTS clinica_fonoaudiologia
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE clinica_fonoaudiologia;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS clinicas_exames;
DROP TABLE IF EXISTS atendimentos_clinicas;
DROP TABLE IF EXISTS matricula_atendimentos;
DROP TABLE IF EXISTS professores_atendimentos;
DROP TABLE IF EXISTS responsaveis_pacientes;
DROP TABLE IF EXISTS atendimentos_procedimentos;
DROP TABLE IF EXISTS procedimentos;
DROP TABLE IF EXISTS atendimentos;
DROP TABLE IF EXISTS matricula;
DROP TABLE IF EXISTS exames;
DROP TABLE IF EXISTS clinicas;
DROP TABLE IF EXISTS professores;
DROP TABLE IF EXISTS alunos;
DROP TABLE IF EXISTS grupo;
DROP TABLE IF EXISTS periodo_letivo;
DROP TABLE IF EXISTS pacientes;
DROP TABLE IF EXISTS responsaveis;
DROP TABLE IF EXISTS usuarios;

SET FOREIGN_KEY_CHECKS = 1;


CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  perfil VARCHAR(20) NOT NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
  data_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uk_usuarios_email UNIQUE (email),

  CONSTRAINT chk_usuarios_perfil
    CHECK (perfil IN ('ADMIN', 'SECRETARIA', 'PROFESSOR', 'ALUNO', 'COORDENADOR')),

  CONSTRAINT chk_usuarios_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'BLOQUEADO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE responsaveis (
  id_responsavel INT AUTO_INCREMENT PRIMARY KEY,
  nome_completo VARCHAR(100) NOT NULL,
  cpf CHAR(11) NULL,
  whatsapp VARCHAR(20) NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_responsaveis_cpf UNIQUE (cpf),

  CONSTRAINT chk_responsaveis_cpf
    CHECK (cpf IS NULL OR CHAR_LENGTH(cpf) = 11),

  CONSTRAINT chk_responsaveis_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE pacientes (
  id_paciente INT AUTO_INCREMENT PRIMARY KEY,
  cod_prontuario VARCHAR(20) NOT NULL,
  local_fisico_prontuario VARCHAR(200) NULL,
  nome_completo VARCHAR(100) NOT NULL,
  data_nascimento DATE NOT NULL,
  cpf CHAR(11) NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_pacientes_cod_prontuario UNIQUE (cod_prontuario),
  CONSTRAINT uk_pacientes_cpf UNIQUE (cpf),

  CONSTRAINT chk_pacientes_cpf
    CHECK (cpf IS NULL OR CHAR_LENGTH(cpf) = 11),

  CONSTRAINT chk_pacientes_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO', 'ALTA', 'ARQUIVADO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE periodo_letivo (
  id_periodo_letivo INT AUTO_INCREMENT PRIMARY KEY,
  periodo VARCHAR(20) NOT NULL,
  data_inicial DATE NOT NULL,
  data_final DATE NOT NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_periodo_letivo_periodo UNIQUE (periodo),

  CONSTRAINT chk_periodo_letivo_datas
    CHECK (data_final >= data_inicial),

  CONSTRAINT chk_periodo_letivo_situacao
    CHECK (situacao IN ('ATIVO', 'ENCERRADO', 'CANCELADO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE grupo (
  id_grupo INT AUTO_INCREMENT PRIMARY KEY,
  grupo VARCHAR(50) NOT NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_grupo_nome UNIQUE (grupo),

  CONSTRAINT chk_grupo_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE clinicas (
  id_clinica INT AUTO_INCREMENT PRIMARY KEY,
  clinica VARCHAR(50) NOT NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_clinicas_clinica UNIQUE (clinica),

  CONSTRAINT chk_clinicas_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE exames (
  id_exame INT AUTO_INCREMENT PRIMARY KEY,
  exame VARCHAR(50) NOT NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_exames_exame UNIQUE (exame),

  CONSTRAINT chk_exames_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE professores (
  id_professor INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  nome_completo VARCHAR(100) NOT NULL,
  telefone VARCHAR(20) NULL,
  email VARCHAR(100) NOT NULL,
  data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_professores_usuario UNIQUE (id_usuario),
  CONSTRAINT uk_professores_email UNIQUE (email),

  CONSTRAINT fk_professores_usuarios
    FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id_usuario)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT chk_professores_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE alunos (
  id_aluno INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  telefone VARCHAR(20) NULL,
  ra VARCHAR(30) NOT NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVO',

  CONSTRAINT uk_alunos_usuario UNIQUE (id_usuario),
  CONSTRAINT uk_alunos_email UNIQUE (email),
  CONSTRAINT uk_alunos_ra UNIQUE (ra),

  CONSTRAINT fk_alunos_usuarios
    FOREIGN KEY (id_usuario)
    REFERENCES usuarios (id_usuario)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT chk_alunos_situacao
    CHECK (situacao IN ('ATIVO', 'INATIVO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE responsaveis_pacientes (
  id_responsavel_paciente INT AUTO_INCREMENT PRIMARY KEY,
  id_responsavel INT NOT NULL,
  id_paciente INT NOT NULL,
  grau_parentesco VARCHAR(50) NULL,
  observacoes VARCHAR(255) NULL,

  CONSTRAINT uk_responsaveis_pacientes
    UNIQUE (id_responsavel, id_paciente),

  INDEX idx_resp_pac_responsavel (id_responsavel),
  INDEX idx_resp_pac_paciente (id_paciente),

  CONSTRAINT fk_resp_pac_responsaveis
    FOREIGN KEY (id_responsavel)
    REFERENCES responsaveis (id_responsavel)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  CONSTRAINT fk_resp_pac_pacientes
    FOREIGN KEY (id_paciente)
    REFERENCES pacientes (id_paciente)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE matricula (
  id_matricula INT AUTO_INCREMENT PRIMARY KEY,
  id_grupo INT NOT NULL,
  id_aluno INT NOT NULL,
  id_periodo_letivo INT NOT NULL,
  data_matricula_inicio DATE NOT NULL,
  data_matricula_final DATE NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'ATIVA',

  CONSTRAINT uk_matricula_grupo_aluno_periodo
    UNIQUE (id_grupo, id_aluno, id_periodo_letivo),

  INDEX idx_matricula_grupo (id_grupo),
  INDEX idx_matricula_aluno (id_aluno),
  INDEX idx_matricula_periodo_letivo (id_periodo_letivo),

  CONSTRAINT fk_matricula_grupo
    FOREIGN KEY (id_grupo)
    REFERENCES grupo (id_grupo)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT fk_matricula_alunos
    FOREIGN KEY (id_aluno)
    REFERENCES alunos (id_aluno)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT fk_matricula_periodo_letivo
    FOREIGN KEY (id_periodo_letivo)
    REFERENCES periodo_letivo (id_periodo_letivo)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT chk_matricula_datas
    CHECK (
      data_matricula_final IS NULL
      OR data_matricula_final >= data_matricula_inicio
    ),

  CONSTRAINT chk_matricula_situacao
    CHECK (situacao IN ('ATIVA', 'ENCERRADA', 'CANCELADA', 'TRANCADA'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE atendimentos (
  id_atendimento INT AUTO_INCREMENT PRIMARY KEY,
  id_paciente INT NOT NULL,
  data_hora_agendada DATETIME NOT NULL,
  data_hora_atendimento DATETIME NULL,
  situacao VARCHAR(20) NOT NULL DEFAULT 'AGENDADO',

  INDEX idx_atendimentos_paciente (id_paciente),
  INDEX idx_atendimentos_data_hora_agendada (data_hora_agendada),

  CONSTRAINT fk_atendimentos_pacientes
    FOREIGN KEY (id_paciente)
    REFERENCES pacientes (id_paciente)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT chk_atendimentos_situacao
    CHECK (situacao IN ('AGENDADO', 'REALIZADO', 'CANCELADO', 'FALTOU', 'REMARCADO'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE professores_atendimentos (
  id_professor_atendimento INT AUTO_INCREMENT PRIMARY KEY,
  id_professor INT NOT NULL,
  id_atendimento INT NOT NULL,
  observacoes VARCHAR(255) NULL,

  CONSTRAINT uk_professores_atendimentos
    UNIQUE (id_professor, id_atendimento),

  INDEX idx_prof_atend_professor (id_professor),
  INDEX idx_prof_atend_atendimento (id_atendimento),

  CONSTRAINT fk_prof_atend_professores
    FOREIGN KEY (id_professor)
    REFERENCES professores (id_professor)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  CONSTRAINT fk_prof_atend_atendimentos
    FOREIGN KEY (id_atendimento)
    REFERENCES atendimentos (id_atendimento)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE matricula_atendimentos (
  id_matricula_atendimento INT AUTO_INCREMENT PRIMARY KEY,
  id_matricula INT NOT NULL,
  id_atendimento INT NOT NULL,
  observacoes VARCHAR(255) NULL,

  CONSTRAINT uk_matricula_atendimentos
    UNIQUE (id_matricula, id_atendimento),

  INDEX idx_mat_atend_matricula (id_matricula),
  INDEX idx_mat_atend_atendimento (id_atendimento),

  CONSTRAINT fk_mat_atend_matricula
    FOREIGN KEY (id_matricula)
    REFERENCES matricula (id_matricula)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  CONSTRAINT fk_mat_atend_atendimentos
    FOREIGN KEY (id_atendimento)
    REFERENCES atendimentos (id_atendimento)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE atendimentos_clinicas (
  id_atendimento_clinica INT AUTO_INCREMENT PRIMARY KEY,
  id_clinica INT NOT NULL,
  id_atendimento INT NOT NULL,
  observacoes VARCHAR(500) NULL,

  CONSTRAINT uk_atendimentos_clinicas
    UNIQUE (id_atendimento, id_clinica),

  INDEX idx_atend_clinicas_clinica (id_clinica),
  INDEX idx_atend_clinicas_atendimento (id_atendimento),

  CONSTRAINT fk_atend_clinicas_clinicas
    FOREIGN KEY (id_clinica)
    REFERENCES clinicas (id_clinica)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT fk_atend_clinicas_atendimentos
    FOREIGN KEY (id_atendimento)
    REFERENCES atendimentos (id_atendimento)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE clinicas_exames (
  id_clinica_exame INT AUTO_INCREMENT PRIMARY KEY,
  id_exame INT NOT NULL,
  id_clinica INT NOT NULL,
  resultado_obs VARCHAR(500) NULL,
  path_documento VARCHAR(255) NULL,

  CONSTRAINT uk_clinicas_exames
    UNIQUE (id_clinica, id_exame),

  INDEX idx_clinicas_exames_clinica (id_clinica),
  INDEX idx_clinicas_exames_exame (id_exame),

  CONSTRAINT fk_clinicas_exames_clinicas
    FOREIGN KEY (id_clinica)
    REFERENCES clinicas (id_clinica)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  CONSTRAINT fk_clinicas_exames_exames
    FOREIGN KEY (id_exame)
    REFERENCES exames (id_exame)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
