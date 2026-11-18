// Consultas do painel de pendências (C6, C6b, C6c de database/03_consultas_apoio.sql), já filtradas pelo escopo.
// O escopo vem de filtroEscopoPaciente(..., 'pc.id_paciente'): toda consulta junta PACIENTES pc.
// Cada lista traz no máximo LIMITE linhas; `total` (janela COUNT OVER) diz quantas existem de fato.
const db = require('../../config/db');

const LIMITE = 100;

const painelRepository = {
  LIMITE,

  /** Indicadores do dashboard (12.6): totais de cadastro. Pacientes já no escopo de quem pede. */
  async totais(escopo) {
    const [linha] = await db.query(
      `SELECT
         (SELECT COUNT(*) FROM ALUNOS al WHERE al.situacao = 'ATIVO') AS alunos,
         (SELECT COUNT(*) FROM PROFESSORES pr WHERE pr.situacao = 'ATIVO') AS professores,
         (SELECT COUNT(*) FROM MATRICULAS m WHERE m.situacao = 'ATIVA') AS matriculas,
         (SELECT COUNT(*) FROM PACIENTES pc WHERE pc.situacao = 'ATIVO' AND ${escopo.sql}) AS pacientes`,
      escopo.params,
    );
    return linha;
  },

  /** Atendimentos por mês e situação no período (para o gráfico), no escopo de quem pede. */
  async atendimentosPorMes(inicio, fim, escopo) {
    return db.query(
      `SELECT DATE_FORMAT(a.data_hora_agendada, '%Y-%m') AS mes, a.situacao, COUNT(*) AS total
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
        WHERE a.data_hora_agendada BETWEEN ? AND ? AND ${escopo.sql}
        GROUP BY mes, a.situacao
        ORDER BY mes`,
      [inicio, fim, ...escopo.params],
    );
  },

  /** C6: documentos numa situação (AGUARDANDO_APROVACAO ou RASCUNHO), dos quatro tipos. */
  async documentosNaSituacao(situacao, escopo) {
    return db.query(
      `SELECT d.*, COUNT(*) OVER () AS total FROM (
         SELECT 'EVOLUCAO' AS documento, e.id_evolucao AS id, a.id_atendimento, a.id_paciente, a.data_hora_agendada AS data_referencia,
                pe.nome_completo AS paciente, COALESCE(e.data_hora_ultima_alteracao, e.data_hora_criacao) AS data_hora_alteracao
           FROM EVOLUCOES e
           JOIN ATENDIMENTOS a ON a.id_atendimento = e.id_atendimento
           JOIN PACIENTES pc   ON pc.id_paciente   = a.id_paciente
           JOIN PESSOAS pe     ON pe.id_pessoa     = pc.id_pessoa
          WHERE e.situacao = ? AND ${escopo.sql}
         UNION ALL
         SELECT 'PTD', p.id_ptd, a.id_atendimento, a.id_paciente, a.data_hora_agendada,
                pe.nome_completo, COALESCE(p.data_hora_ultima_alteracao, p.data_hora_criacao)
           FROM PTDS p
           JOIN ATENDIMENTOS a ON a.id_atendimento = p.id_atendimento
           JOIN PACIENTES pc   ON pc.id_paciente   = a.id_paciente
           JOIN PESSOAS pe     ON pe.id_pessoa     = pc.id_pessoa
          WHERE p.situacao = ? AND ${escopo.sql}
         UNION ALL
         SELECT 'PTG', g.id_ptg, NULL, g.id_paciente, g.data_avaliacao,
                pe.nome_completo, COALESCE(g.data_hora_ultima_alteracao, g.data_hora_criacao)
           FROM PTGS g
           JOIN PACIENTES pc ON pc.id_paciente = g.id_paciente
           JOIN PESSOAS pe   ON pe.id_pessoa   = pc.id_pessoa
          WHERE g.situacao = ? AND ${escopo.sql}
         UNION ALL
         SELECT 'ANAMNESE', n.id_anamnese, n.id_atendimento, n.id_paciente, n.data_avaliacao,
                pe.nome_completo, COALESCE(n.data_hora_ultima_alteracao, n.data_hora_criacao)
           FROM ANAMNESES n
           JOIN PACIENTES pc ON pc.id_paciente = n.id_paciente
           JOIN PESSOAS pe   ON pe.id_pessoa   = pc.id_pessoa
          WHERE n.situacao = ? AND ${escopo.sql}
       ) d
       ORDER BY d.data_hora_alteracao
       LIMIT ${LIMITE}`,
      [situacao, ...escopo.params, situacao, ...escopo.params, situacao, ...escopo.params, situacao, ...escopo.params],
    );
  },

  /** C6b: atendimentos realizados cujo PTD não foi concluído (ou nem existe). Só avisa, não bloqueia. */
  async ptdPendente(escopo) {
    return db.query(
      `SELECT a.id_atendimento, a.id_paciente, a.data_hora_agendada, pe.nome_completo AS paciente,
              p.id_ptd, p.situacao AS situacao_ptd, COUNT(*) OVER () AS total
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS pe   ON pe.id_pessoa   = pc.id_pessoa
         LEFT JOIN PTDS p  ON p.id_atendimento = a.id_atendimento
        WHERE a.situacao = 'REALIZADO'
          AND (p.id_ptd IS NULL OR p.situacao <> 'CONCLUIDO')
          AND ${escopo.sql}
        ORDER BY a.data_hora_agendada
        LIMIT ${LIMITE}`,
      escopo.params,
    );
  },

  /** C6c: atendimentos encerrados sem evolução (REMARCADO fica de fora até a P6). */
  async semEvolucao(escopo) {
    return db.query(
      `SELECT a.id_atendimento, a.id_paciente, a.data_hora_agendada, a.situacao, pe.nome_completo AS paciente,
              COUNT(*) OVER () AS total
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS pe   ON pe.id_pessoa   = pc.id_pessoa
         LEFT JOIN EVOLUCOES e ON e.id_atendimento = a.id_atendimento
        WHERE a.situacao IN ('REALIZADO', 'CANCELADO', 'FALTOU')
          AND e.id_evolucao IS NULL
          AND ${escopo.sql}
        ORDER BY a.data_hora_agendada
        LIMIT ${LIMITE}`,
      escopo.params,
    );
  },
};

module.exports = painelRepository;
