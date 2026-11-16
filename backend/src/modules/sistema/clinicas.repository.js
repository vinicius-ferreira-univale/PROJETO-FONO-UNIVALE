// Clínicas ("exames"). O cadastro completo entra na etapa 6.1; aqui, leitura para seleção.
const db = require('../../config/db');

const clinicasRepository = {
  async opcoes() {
    return db.query("SELECT c.id_clinica, c.clinica FROM CLINICAS c WHERE c.situacao = 'ATIVO' ORDER BY c.clinica");
  },

  /** Quantas das clínicas informadas existem e estão ativas. */
  async contarAtivas(ids, conexao) {
    if (!ids.length) return 0;
    const [{ total }] = await db.query(
      `SELECT COUNT(*) AS total FROM CLINICAS c WHERE c.situacao = 'ATIVO' AND c.id_clinica IN (${ids.map(() => '?').join(', ')})`,
      ids,
      conexao,
    );
    return total;
  },
};

module.exports = clinicasRepository;
