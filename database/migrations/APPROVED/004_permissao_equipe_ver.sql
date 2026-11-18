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
