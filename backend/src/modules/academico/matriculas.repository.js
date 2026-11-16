const db = require('../../config/db');

const SELECT_MATRICULA = `
  SELECT m.id_matricula, m.id_grupo, m.id_aluno, m.id_periodo_letivo, m.data_inicio, m.data_fim, m.situacao,
         g.grupo, al.ra, pe.nome_completo AS aluno
    FROM MATRICULAS m
    JOIN GRUPOS g   ON g.id_grupo   = m.id_grupo
    JOIN ALUNOS al  ON al.id_aluno  = m.id_aluno
    JOIN PESSOAS pe ON pe.id_pessoa = al.id_pessoa`;

const matriculasRepository = {
  /** Matrículas do período (ativas primeiro), por grupo e nome. */
  async listarDoPeriodo(idPeriodo) {
    return db.query(
      `${SELECT_MATRICULA}
        WHERE m.id_periodo_letivo = ?
        ORDER BY m.situacao <> 'ATIVA', g.grupo, pe.nome_completo, m.data_inicio DESC`,
      [idPeriodo],
    );
  },

  async buscarPorId(id, conexao) {
    const [linha] = await db.query(`${SELECT_MATRICULA} WHERE m.id_matricula = ?`, [id], conexao);
    return linha || null;
  },

  /** Matrícula ativa do aluno no período, travada para trocar de grupo. */
  async travarAtiva(idAluno, idPeriodo, conexao) {
    const [linha] = await db.query(
      "SELECT m.id_matricula, m.id_grupo, m.data_inicio FROM MATRICULAS m WHERE m.id_aluno = ? AND m.id_periodo_letivo = ? AND m.situacao = 'ATIVA' FOR UPDATE",
      [idAluno, idPeriodo],
      conexao,
    );
    return linha || null;
  },

  async inserir({ id_grupo, id_aluno, id_periodo_letivo, data_inicio }, conexao) {
    const resultado = await db.query(
      'INSERT INTO MATRICULAS (id_grupo, id_aluno, id_periodo_letivo, data_inicio) VALUES (?, ?, ?, ?)',
      [id_grupo, id_aluno, id_periodo_letivo, data_inicio],
      conexao,
    );
    return resultado.insertId;
  },

  /** Encerra/tranca/cancela: situação + data final. */
  async finalizar(id, { situacao, data_fim }, conexao) {
    await db.query('UPDATE MATRICULAS SET situacao = ?, data_fim = ? WHERE id_matricula = ?', [situacao, data_fim, id], conexao);
  },
};

module.exports = matriculasRepository;
