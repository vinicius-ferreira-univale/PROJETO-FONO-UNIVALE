-- =====================================================================
-- Consultas de apoio — referência para a API e os relatórios.
-- Parâmetros aparecem como variáveis de sessão (@...) para testar no
-- cliente MySQL; na API, use parâmetros preparados (?).
-- =====================================================================

USE clinica_fonoaudiologia;

-- ---------------------------------------------------------------------
-- C1. Permissões efetivas de quem fez login (carregar no login)
--     Se o mesmo código vier com TODOS e VINCULADOS, vale TODOS.
-- ---------------------------------------------------------------------
SET @id_pessoa = 1;
SELECT codigo_permissao,
       CASE WHEN SUM(escopo = 'TODOS') > 0 THEN 'TODOS' ELSE 'VINCULADOS' END AS escopo
  FROM VW_PERMISSOES_PESSOA
 WHERE id_pessoa = @id_pessoa
 GROUP BY codigo_permissao
 ORDER BY codigo_permissao;

-- ---------------------------------------------------------------------
-- C2. Pacientes que um ALUNO pode ver (escopo VINCULADOS)
-- ---------------------------------------------------------------------
SET @id_aluno = 1;
SELECT DISTINCT pc.id_paciente, pe.nome_completo, pc.cod_prontuario
  FROM VW_ACESSO_ALUNO_PACIENTE v
  JOIN PACIENTES pc ON pc.id_paciente = v.id_paciente
  JOIN PESSOAS   pe ON pe.id_pessoa   = pc.id_pessoa
 WHERE v.id_aluno = @id_aluno
 ORDER BY pe.nome_completo;

-- ---------------------------------------------------------------------
-- C3. Faltas NÃO justificadas por paciente num período letivo
--     (só exibição: a decisão de desligar é da clínica)
-- ---------------------------------------------------------------------
SET @id_periodo_letivo = 1;
SELECT pe.nome_completo AS paciente, pc.cod_prontuario,
       COUNT(*) AS faltas_nao_justificadas
  FROM ATENDIMENTOS a
  JOIN PERIODOS_LETIVOS pl ON pl.id_periodo_letivo = @id_periodo_letivo
                          AND DATE(a.data_hora_agendada) BETWEEN pl.data_inicio AND pl.data_fim
  JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
  JOIN PESSOAS   pe ON pe.id_pessoa   = pc.id_pessoa
 WHERE a.situacao = 'FALTOU' AND a.falta_justificada = 0
 GROUP BY pc.id_paciente, pe.nome_completo, pc.cod_prontuario
 ORDER BY faltas_nao_justificadas DESC;

-- ---------------------------------------------------------------------
-- C4. Folha de evolução do paciente (texto corrido, ordem cronológica)
-- ---------------------------------------------------------------------
SET @id_paciente = 1;
SELECT COALESCE(a.data_hora_atendimento, a.data_hora_agendada) AS data_hora,
       e.texto, e.situacao
  FROM EVOLUCOES e
  JOIN ATENDIMENTOS a ON a.id_atendimento = e.id_atendimento
 WHERE a.id_paciente = @id_paciente
 ORDER BY data_hora;

-- C4b. Última página da folha: quem participou de cada atendimento
SELECT COALESCE(a.data_hora_atendimento, a.data_hora_agendada) AS data_hora,
       pe.nome_completo, ap.tipo_participacao, ap.autor_evolucao,
       COALESCE(al.ra, pr.registro_crfa) AS identificacao
  FROM ATENDIMENTOS_PARTICIPANTES ap
  JOIN ATENDIMENTOS a      ON a.id_atendimento = ap.id_atendimento
  LEFT JOIN ALUNOS al      ON al.id_aluno      = ap.id_aluno
  LEFT JOIN PROFESSORES pr ON pr.id_professor  = ap.id_professor
  JOIN PESSOAS pe          ON pe.id_pessoa     = COALESCE(al.id_pessoa, pr.id_pessoa)
 WHERE a.id_paciente = @id_paciente
 ORDER BY data_hora, FIELD(ap.tipo_participacao, 'SUPERVISIONOU', 'EXECUTOU', 'ACOMPANHOU');

-- ---------------------------------------------------------------------
-- C5. Relatório de extensionistas: participações por aluno no período
-- ---------------------------------------------------------------------
SELECT pe.nome_completo AS aluno, al.ra,
       SUM(ap.tipo_participacao = 'EXECUTOU')   AS executou,
       SUM(ap.tipo_participacao = 'ACOMPANHOU') AS acompanhou,
       COUNT(*)                                 AS total_atendimentos
  FROM ATENDIMENTOS_PARTICIPANTES ap
  JOIN ALUNOS  al ON al.id_aluno  = ap.id_aluno
  JOIN PESSOAS pe ON pe.id_pessoa = al.id_pessoa
  JOIN ATENDIMENTOS a ON a.id_atendimento = ap.id_atendimento
  JOIN PERIODOS_LETIVOS pl ON pl.id_periodo_letivo = @id_periodo_letivo
                          AND DATE(a.data_hora_agendada) BETWEEN pl.data_inicio AND pl.data_fim
 WHERE a.situacao = 'REALIZADO'
 GROUP BY al.id_aluno, pe.nome_completo, al.ra
 ORDER BY pe.nome_completo;

-- C5b. Substituições: atendimentos em que o aluno responsável na data
--      não estava entre quem EXECUTOU (deduzido, sem campo explícito)
SELECT a.id_atendimento, a.data_hora_agendada, pe.nome_completo AS paciente,
       pr.nome_completo AS aluno_responsavel_na_data
  FROM ATENDIMENTOS a
  JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
  JOIN PESSOAS   pe ON pe.id_pessoa   = pc.id_pessoa
  JOIN PACIENTES_ALUNOS pa ON pa.id_paciente = a.id_paciente
                          AND DATE(a.data_hora_agendada) >= pa.data_inicio
                          AND (pa.data_fim IS NULL OR DATE(a.data_hora_agendada) <= pa.data_fim)
  JOIN ALUNOS  ar ON ar.id_aluno  = pa.id_aluno
  JOIN PESSOAS pr ON pr.id_pessoa = ar.id_pessoa
 WHERE a.situacao = 'REALIZADO'
   AND NOT EXISTS (SELECT 1 FROM ATENDIMENTOS_PARTICIPANTES ap
                    WHERE ap.id_atendimento = a.id_atendimento
                      AND ap.id_aluno = pa.id_aluno
                      AND ap.tipo_participacao = 'EXECUTOU');

-- ---------------------------------------------------------------------
-- C6. Pendências para o professor (painel inicial)
-- ---------------------------------------------------------------------
SELECT 'EVOLUCAO' AS documento, e.id_evolucao AS id, a.data_hora_agendada, pe.nome_completo AS paciente
  FROM EVOLUCOES e
  JOIN ATENDIMENTOS a ON a.id_atendimento = e.id_atendimento
  JOIN PACIENTES pc   ON pc.id_paciente   = a.id_paciente
  JOIN PESSOAS pe     ON pe.id_pessoa     = pc.id_pessoa
 WHERE e.situacao = 'AGUARDANDO_APROVACAO'
UNION ALL
SELECT 'PTD', p.id_ptd, a.data_hora_agendada, pe.nome_completo
  FROM PTDS p
  JOIN ATENDIMENTOS a ON a.id_atendimento = p.id_atendimento
  JOIN PACIENTES pc   ON pc.id_paciente   = a.id_paciente
  JOIN PESSOAS pe     ON pe.id_pessoa     = pc.id_pessoa
 WHERE p.situacao = 'AGUARDANDO_APROVACAO'
UNION ALL
SELECT 'PTG', g.id_ptg, NULL, pe.nome_completo
  FROM PTGS g
  JOIN PACIENTES pc ON pc.id_paciente = g.id_paciente
  JOIN PESSOAS pe   ON pe.id_pessoa   = pc.id_pessoa
 WHERE g.situacao = 'AGUARDANDO_APROVACAO'
UNION ALL
SELECT 'ANAMNESE', n.id_anamnese, NULL, pe.nome_completo
  FROM ANAMNESES n
  JOIN PACIENTES pc ON pc.id_paciente = n.id_paciente
  JOIN PESSOAS pe   ON pe.id_pessoa   = pc.id_pessoa
 WHERE n.situacao = 'AGUARDANDO_APROVACAO'
ORDER BY data_hora_agendada;

-- C6b. Atendimentos realizados com PTD pendente (não bloqueia; só avisa)
SELECT a.id_atendimento, a.data_hora_agendada, pe.nome_completo AS paciente,
       COALESCE(p.situacao, 'SEM PTD') AS situacao_ptd
  FROM ATENDIMENTOS a
  JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
  JOIN PESSOAS pe   ON pe.id_pessoa   = pc.id_pessoa
  LEFT JOIN PTDS p  ON p.id_atendimento = a.id_atendimento
 WHERE a.situacao = 'REALIZADO'
   AND (p.id_ptd IS NULL OR p.situacao <> 'CONCLUIDO');

-- C6c. Atendimentos sem evolução (a evolução é obrigatória;
--      REMARCADO depende da pendência P6)
SELECT a.id_atendimento, a.data_hora_agendada, a.situacao
  FROM ATENDIMENTOS a
  LEFT JOIN EVOLUCOES e ON e.id_atendimento = a.id_atendimento
 WHERE a.situacao IN ('REALIZADO', 'CANCELADO', 'FALTOU')
   AND e.id_evolucao IS NULL;

-- ---------------------------------------------------------------------
-- C7. Próxima sequência da pasta do Drive (linha do tempo do paciente)
--     Rodar DENTRO da transação que grava a pasta; o FOR UPDATE trava as
--     linhas do paciente e o UNIQUE (id_paciente, sequencia) é a garantia
--     final contra duplicidade.
-- ---------------------------------------------------------------------
-- START TRANSACTION;
SELECT COALESCE(MAX(sequencia), 0) + 1 AS proxima_sequencia
  FROM ATENDIMENTOS_PASTAS_DRIVE
 WHERE id_paciente = @id_paciente
   FOR UPDATE;
-- (cria a pasta no Drive e faz o INSERT em ATENDIMENTOS_PASTAS_DRIVE)
-- COMMIT;

-- ---------------------------------------------------------------------
-- C8. Quadro de notificações de uma pessoa, com marcação de "nova".
--     @perfil = perfil da sessão (o coordenador vê também as de COORDENADOR).
-- ---------------------------------------------------------------------
SET @id_pessoa = 3, @perfil = 'ALUNO';
SELECT n.id_notificacao, n.tipo_evento, n.mensagem, n.data_hora,
       (nl.id_notificacao_leitura IS NULL) AS nova
  FROM NOTIFICACOES n
  LEFT JOIN PERFIS pf ON pf.id_perfil = n.id_perfil_destino
  LEFT JOIN NOTIFICACOES_LEITURAS nl
         ON nl.id_notificacao = n.id_notificacao AND nl.id_pessoa = @id_pessoa
 WHERE n.id_perfil_destino IS NULL OR pf.codigo = @perfil
 ORDER BY n.data_hora DESC;
