// Consultas dos relatórios (C3, C5, C5b de database/03_consultas_apoio.sql). Escopo sempre em pc.id_paciente.
const db = require('../../config/db');

const relatoriosRepository = {
  /** C3 ampliada: por paciente com falta no período, faltas justificadas e não justificadas e atendimentos que contam. */
  async faltasPorPaciente({ inicio, fim, escopo }) {
    return db.query(
      `SELECT pc.id_paciente, pe.nome_completo AS paciente, pc.cod_prontuario,
              SUM(a.situacao IN ('AGENDADO', 'REALIZADO', 'FALTOU')) AS atendimentos,
              SUM(a.situacao = 'FALTOU' AND a.falta_justificada = 1) AS faltas_justificadas,
              SUM(a.situacao = 'FALTOU' AND a.falta_justificada = 0) AS faltas_nao_justificadas
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         JOIN PESSOAS   pe ON pe.id_pessoa   = pc.id_pessoa
        WHERE a.data_hora_agendada BETWEEN ? AND ?
          AND ${escopo.sql}
        GROUP BY pc.id_paciente, pe.nome_completo, pc.cod_prontuario
       HAVING SUM(a.situacao = 'FALTOU') > 0
        ORDER BY faltas_nao_justificadas DESC, faltas_justificadas DESC, pe.nome_completo`,
      [inicio, fim, ...escopo.params],
    );
  },

  /** As faltas de um paciente no período, com quem registrou. */
  async faltasDoPaciente({ idPaciente, inicio, fim, escopo }) {
    return db.query(
      `SELECT a.id_atendimento, a.data_hora_agendada, a.falta_justificada, a.justificativa_situacao,
              a.data_hora_situacao, pr.nome_completo AS registrado_por
         FROM ATENDIMENTOS a
         JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
         LEFT JOIN PESSOAS pr ON pr.id_pessoa = a.id_pessoa_situacao
        WHERE a.id_paciente = ? AND a.situacao = 'FALTOU'
          AND a.data_hora_agendada BETWEEN ? AND ?
          AND ${escopo.sql}
        ORDER BY a.data_hora_agendada`,
      [idPaciente, inicio, fim, ...escopo.params],
    );
  },
};

module.exports = relatoriosRepository;
