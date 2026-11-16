// Clínicas envolvidas no atendimento (RN15: um atendimento pode envolver várias).
const db = require('../../config/db');

const atendimentosClinicasRepository = {
  async listar(idAtendimento, conexao) {
    return db.query(
      `SELECT ac.id_atendimento_clinica, ac.id_clinica, c.clinica, ac.observacao
         FROM ATENDIMENTOS_CLINICAS ac
         JOIN CLINICAS c ON c.id_clinica = ac.id_clinica
        WHERE ac.id_atendimento = ?
        ORDER BY c.clinica`,
      [idAtendimento],
      conexao,
    );
  },

  /** Troca o conjunto de clínicas do atendimento pelo informado. */
  async substituir(idAtendimento, idsClinicas, conexao) {
    await db.query('DELETE FROM ATENDIMENTOS_CLINICAS WHERE id_atendimento = ?', [idAtendimento], conexao);
    for (const idClinica of idsClinicas) {
      await db.query('INSERT INTO ATENDIMENTOS_CLINICAS (id_atendimento, id_clinica) VALUES (?, ?)', [idAtendimento, idClinica], conexao);
    }
  },
};

module.exports = atendimentosClinicasRepository;
