// Exames (ADR-20, migração 003): catálogo. Não se apaga: inativa.
const db = require('../../config/db');

const examesRepository = {
  async opcoes() {
    return db.query("SELECT e.id_exame, e.exame FROM EXAMES e WHERE e.situacao = 'ATIVO' ORDER BY e.exame");
  },

  async listar() {
    return db.query('SELECT e.id_exame, e.exame, e.descricao, e.situacao FROM EXAMES e ORDER BY e.situacao, e.exame');
  },

  async buscarPorId(id, conexao) {
    const [linha] = await db.query('SELECT e.id_exame, e.exame, e.descricao, e.situacao FROM EXAMES e WHERE e.id_exame = ?', [id], conexao);
    return linha || null;
  },

  async inserir({ exame, descricao }, conexao) {
    const resultado = await db.query('INSERT INTO EXAMES (exame, descricao) VALUES (?, ?)', [exame, descricao ?? null], conexao);
    return resultado.insertId;
  },

  async atualizar(id, { exame, descricao, situacao }, conexao) {
    await db.query('UPDATE EXAMES SET exame = ?, descricao = ?, situacao = ? WHERE id_exame = ?', [exame, descricao ?? null, situacao, id], conexao);
  },

  /** Ids que existem entre os informados (para validar o vínculo). */
  async existentes(ids, conexao) {
    if (!ids.length) return [];
    const linhas = await db.query(`SELECT e.id_exame FROM EXAMES e WHERE e.id_exame IN (${ids.map(() => '?').join(', ')})`, ids, conexao);
    return linhas.map((l) => l.id_exame);
  },
};

module.exports = examesRepository;
