const db = require('../../config/db');
const { agora } = require('../../shared/utils/datas');

const configuracoesRepository = {
  async listar(chaves) {
    if (!chaves.length) return [];
    return db.query(
      `SELECT c.id_configuracao, c.chave, c.valor, c.data_hora_alteracao, pe.nome_completo AS alterado_por
         FROM CONFIGURACOES c
         LEFT JOIN PESSOAS pe ON pe.id_pessoa = c.id_pessoa_alteracao
        WHERE c.chave IN (${chaves.map(() => '?').join(', ')})`,
      chaves,
    );
  },

  async buscarPorChave(chave, conexao) {
    const [linha] = await db.query(
      'SELECT c.id_configuracao, c.chave, c.valor, c.descricao, c.id_pessoa_alteracao, c.data_hora_alteracao FROM CONFIGURACOES c WHERE c.chave = ?',
      [chave],
      conexao,
    );
    return linha || null;
  },

  /** Grava (cria se ainda não existe). A UNIQUE uk_configuracoes_chave garante uma linha por chave. */
  async gravar({ chave, valor, descricao }, idPessoa, conexao) {
    await db.query(
      `INSERT INTO CONFIGURACOES (chave, valor, descricao, id_pessoa_alteracao, data_hora_alteracao) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE valor = VALUES(valor), id_pessoa_alteracao = VALUES(id_pessoa_alteracao), data_hora_alteracao = VALUES(data_hora_alteracao)`,
      [chave, valor, descricao, idPessoa, agora()],
      conexao,
    );
  },
};

module.exports = configuracoesRepository;
