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
