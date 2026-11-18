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
