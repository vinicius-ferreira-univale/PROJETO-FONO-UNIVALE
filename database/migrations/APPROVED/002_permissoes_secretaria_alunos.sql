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
