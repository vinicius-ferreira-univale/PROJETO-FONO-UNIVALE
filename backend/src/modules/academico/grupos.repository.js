const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');

const CAMPOS = ['grupo', 'situacao'];

const gruposRepository = {
  async listar() {
    return db.query('SELECT g.id_grupo, g.grupo, g.situacao FROM GRUPOS g ORDER BY g.situacao, g.grupo');
  },

  async buscarPorId(id, conexao) {
    const [linha] = await db.query('SELECT g.id_grupo, g.grupo, g.situacao FROM GRUPOS g WHERE g.id_grupo = ?', [id], conexao);
    return linha || null;
  },

  async inserir({ grupo }, conexao) {
    const resultado = await db.query('INSERT INTO GRUPOS (grupo) VALUES (?)', [grupo], conexao);
    return resultado.insertId;
  },

  async atualizar(id, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const colunas = Object.keys(linha);
    if (!colunas.length) return;
    await db.query(
      `UPDATE GRUPOS SET ${colunas.map((c) => `${c} = ?`).join(', ')} WHERE id_grupo = ?`,
      [...colunas.map((c) => linha[c]), id],
      conexao,
    );
  },
};

module.exports = gruposRepository;
