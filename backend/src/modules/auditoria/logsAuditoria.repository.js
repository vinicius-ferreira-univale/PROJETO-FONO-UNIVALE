const db = require('../../config/db');
const { agora } = require('../../shared/utils/datas');

const logsAuditoriaRepository = {
  async inserir({ id_pessoa, acao, tabela, id_registro, dado_anterior, dado_posterior, ip }, conexao) {
    const resultado = await db.query(
      `INSERT INTO LOGS_AUDITORIA (id_pessoa, acao, tabela, id_registro, dado_anterior, dado_posterior, ip, data_hora)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_pessoa, acao, tabela, id_registro, dado_anterior, dado_posterior, ip, agora()],
      conexao,
    );
    return resultado.insertId;
  },
};

module.exports = logsAuditoriaRepository;
