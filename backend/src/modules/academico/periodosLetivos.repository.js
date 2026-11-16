const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');

const CAMPOS = ['periodo', 'data_inicio', 'data_fim', 'situacao'];

const periodosLetivosRepository = {
  CAMPOS,

  /** Mais recentes primeiro, com quantos alunos têm matrícula ATIVA. */
  async listar() {
    return db.query(
      `SELECT pl.id_periodo_letivo, pl.periodo, pl.data_inicio, pl.data_fim, pl.situacao,
              (SELECT COUNT(*) FROM MATRICULAS m WHERE m.id_periodo_letivo = pl.id_periodo_letivo AND m.situacao = 'ATIVA') AS alunos_ativos
         FROM PERIODOS_LETIVOS pl
        ORDER BY pl.data_inicio DESC`,
    );
  },

  async buscarPorId(id, conexao) {
    const [linha] = await db.query(
      'SELECT pl.id_periodo_letivo, pl.periodo, pl.data_inicio, pl.data_fim, pl.situacao FROM PERIODOS_LETIVOS pl WHERE pl.id_periodo_letivo = ?',
      [id],
      conexao,
    );
    return linha || null;
  },

  async inserir(dados, conexao) {
    const resultado = await db.query(
      'INSERT INTO PERIODOS_LETIVOS (periodo, data_inicio, data_fim) VALUES (?, ?, ?)',
      [dados.periodo, dados.data_inicio, dados.data_fim],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(id, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const colunas = Object.keys(linha);
    if (!colunas.length) return;
    await db.query(
      `UPDATE PERIODOS_LETIVOS SET ${colunas.map((c) => `${c} = ?`).join(', ')} WHERE id_periodo_letivo = ?`,
      [...colunas.map((c) => linha[c]), id],
      conexao,
    );
  },
};

module.exports = periodosLetivosRepository;
