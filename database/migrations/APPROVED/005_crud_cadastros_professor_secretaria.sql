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
