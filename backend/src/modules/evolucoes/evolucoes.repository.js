const db = require('../../config/db');

const SELECT_EVOLUCAO = `
  SELECT e.id_evolucao, e.id_atendimento, e.texto, e.situacao,
         e.id_pessoa_criacao, e.data_hora_criacao, e.id_pessoa_ultima_alteracao, e.data_hora_ultima_alteracao,
         e.id_professor_aprovacao, e.data_hora_aprovacao,
         pc.nome_completo AS criado_por, pu.nome_completo AS alterado_por, pa.nome_completo AS aprovado_por
    FROM EVOLUCOES e
    JOIN PESSOAS pc ON pc.id_pessoa = e.id_pessoa_criacao
    LEFT JOIN PESSOAS pu ON pu.id_pessoa = e.id_pessoa_ultima_alteracao
    LEFT JOIN PROFESSORES pr ON pr.id_professor = e.id_professor_aprovacao
    LEFT JOIN PESSOAS pa ON pa.id_pessoa = pr.id_pessoa`;

const evolucoesRepository = {
  async buscarPorAtendimento(idAtendimento, conexao) {
    const [linha] = await db.query(`${SELECT_EVOLUCAO} WHERE e.id_atendimento = ?`, [idAtendimento], conexao);
    return linha || null;
  },

  /** Evolução travada para alterar (use dentro da transação). */
  async travarPorAtendimento(idAtendimento, conexao) {
    const [linha] = await db.query(
      `SELECT e.id_evolucao, e.texto, e.situacao, e.id_professor_aprovacao, e.data_hora_aprovacao
         FROM EVOLUCOES e WHERE e.id_atendimento = ? FOR UPDATE`,
      [idAtendimento],
      conexao,
    );
    return linha || null;
  },

  async inserir(dados, conexao) {
    const resultado = await db.query(
      `INSERT INTO EVOLUCOES (id_atendimento, texto, situacao, id_pessoa_criacao, data_hora_criacao, id_professor_aprovacao, data_hora_aprovacao)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [dados.id_atendimento, dados.texto, dados.situacao, dados.id_pessoa_criacao, dados.data_hora_criacao,
        dados.id_professor_aprovacao, dados.data_hora_aprovacao],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(idEvolucao, dados, conexao) {
    await db.query(
      `UPDATE EVOLUCOES
          SET texto = ?, situacao = ?, id_pessoa_ultima_alteracao = ?, data_hora_ultima_alteracao = ?,
              id_professor_aprovacao = ?, data_hora_aprovacao = ?
        WHERE id_evolucao = ?`,
      [dados.texto, dados.situacao, dados.id_pessoa_ultima_alteracao, dados.data_hora_ultima_alteracao,
        dados.id_professor_aprovacao, dados.data_hora_aprovacao, idEvolucao],
      conexao,
    );
  },

  /** Texto anterior guardado antes de cada alteração (RN33). */
  async guardarVersao({ id_evolucao, texto_anterior, id_pessoa_alteracao, data_hora_alteracao }, conexao) {
    await db.query(
      'INSERT INTO EVOLUCOES_HISTORICOS (id_evolucao, texto_anterior, id_pessoa_alteracao, data_hora_alteracao) VALUES (?, ?, ?, ?)',
      [id_evolucao, texto_anterior, id_pessoa_alteracao, data_hora_alteracao],
      conexao,
    );
  },

  async versoes(idEvolucao) {
    return db.query(
      `SELECT h.id_evolucao_historico, h.texto_anterior, h.data_hora_alteracao, pe.nome_completo AS alterado_por
         FROM EVOLUCOES_HISTORICOS h
         JOIN PESSOAS pe ON pe.id_pessoa = h.id_pessoa_alteracao
        WHERE h.id_evolucao = ?
        ORDER BY h.data_hora_alteracao DESC, h.id_evolucao_historico DESC`,
      [idEvolucao],
    );
  },
};

module.exports = evolucoesRepository;
