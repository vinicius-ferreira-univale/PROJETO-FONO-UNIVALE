-- =============================================================================
-- Migração:      008_professor_agenda_e_falta
-- Título:        Professores (e coordenação) agendam, remarcam, cancelam e registram falta
-- Etapa / ref.:  13.9 / R-111
-- Proposta em:   2026-11-19
-- Status:        Proposta — OPCIONAL: executar só se o dono/clínica decidir (pendência P1)
-- Execução:      local: PENDENTE | produção: PENDENTE
-- Motivo:        O dono perguntou (19/11) onde se agenda o paciente: o botão "Novo atendimento" existe na Agenda,
--                em Atendimentos e agora na ficha do paciente, mas só aparece para quem tem ATENDIMENTO_AGENDAR —
--                hoje só a secretaria (FUNCIONARIO). A P1 (professor agenda e registra falta?) ainda espera a clínica.
--                Esta migração libera para PROFESSOR (a coordenação soma o perfil PROFESSOR, RN06).
--                Alternativa sem SQL: Configurações → Permissões, marcar as duas permissões no perfil Professor.
--                NOT EXISTS: pode rodar mesmo que alguma linha já exista (sem erro de UNIQUE).
-- Reversão:      DELETE pp FROM PERFIS_PERMISSOES pp
--                  JOIN PERFIS pf     ON pf.id_perfil    = pp.id_perfil
--                  JOIN PERMISSOES pm ON pm.id_permissao = pp.id_permissao
--                 WHERE pf.codigo = 'PROFESSOR' AND pm.codigo IN ('ATENDIMENTO_AGENDAR', 'FALTA_REGISTRAR');
-- =============================================================================

USE clinica_fonoaudiologia;

INSERT INTO PERFIS_PERMISSOES (id_perfil, id_permissao, escopo)
SELECT pf.id_perfil, pm.id_permissao, 'TODOS'
  FROM (
            SELECT 'PROFESSOR' AS perfil, 'ATENDIMENTO_AGENDAR' AS permissao
  UNION ALL SELECT 'PROFESSOR', 'FALTA_REGISTRAR'
  ) m
  JOIN PERFIS pf     ON pf.codigo = m.perfil
  JOIN PERMISSOES pm ON pm.codigo = m.permissao
 WHERE NOT EXISTS (
         SELECT 1 FROM PERFIS_PERMISSOES x WHERE x.id_perfil = pf.id_perfil AND x.id_permissao = pm.id_permissao
       );
