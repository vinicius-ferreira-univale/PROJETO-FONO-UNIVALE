const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');

const CAMPOS = ['grupo', 'situacao'];

const gruposRepository = {
  async listar() {
    return db.query('SELECT g.id_grupo, g.grupo, g.situacao FROM GRUPOS g ORDER BY g.situacao, g.grupo');
  },

  /** Alunos com matrícula ATIVA em cada grupo (cartões da tela de Grupos, 12.7). */
  async membrosAtivos() {
    return db.query(
      `SELECT m.id_grupo, al.id_aluno, al.ra, pe.nome_completo, pl.periodo
         FROM MATRICULAS m
         JOIN ALUNOS al            ON al.id_aluno           = m.id_aluno
         JOIN PESSOAS pe           ON pe.id_pessoa          = al.id_pessoa
         JOIN PERIODOS_LETIVOS pl  ON pl.id_periodo_letivo  = m.id_periodo_letivo
        WHERE m.situacao = 'ATIVA'
        ORDER BY pe.nome_completo`,
    );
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
