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
