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
