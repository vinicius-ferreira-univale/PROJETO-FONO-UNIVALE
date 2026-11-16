const db = require('../../config/db');

const CAMPOS = ['data_avaliacao', 'hipotese_diagnostica', 'alteracao', 'objetivo_especifico', 'estrategia'];

const SELECT_PTG = `
  SELECT g.id_ptg, g.id_paciente, g.data_avaliacao, g.hipotese_diagnostica, g.alteracao, g.objetivo_especifico, g.estrategia,
         g.situacao, g.id_pessoa_criacao, g.data_hora_criacao, g.id_pessoa_ultima_alteracao, g.data_hora_ultima_alteracao,
         g.id_professor_aprovacao, g.data_hora_aprovacao,
         pc.nome_completo AS criado_por, pu.nome_completo AS alterado_por, pa.nome_completo AS aprovado_por
    FROM PTGS g
    JOIN PESSOAS pc ON pc.id_pessoa = g.id_pessoa_criacao
    LEFT JOIN PESSOAS pu ON pu.id_pessoa = g.id_pessoa_ultima_alteracao
    LEFT JOIN PROFESSORES pr ON pr.id_professor = g.id_professor_aprovacao
    LEFT JOIN PESSOAS pa ON pa.id_pessoa = pr.id_pessoa`;

const ptgsRepository = {
  CAMPOS,

  async buscarPorPaciente(idPaciente, conexao) {
    const [linha] = await db.query(`${SELECT_PTG} WHERE g.id_paciente = ?`, [idPaciente], conexao);
    return linha || null;
  },

  async travarPorPaciente(idPaciente, conexao) {
    const [linha] = await db.query(
      `SELECT g.id_ptg, g.situacao, g.id_professor_aprovacao, g.data_hora_aprovacao,
              g.data_avaliacao, g.hipotese_diagnostica, g.alteracao, g.objetivo_especifico, g.estrategia
         FROM PTGS g WHERE g.id_paciente = ? FOR UPDATE`,
      [idPaciente],
      conexao,
    );
    return linha || null;
  },

  async inserir(dados, conexao) {
    const resultado = await db.query(
      `INSERT INTO PTGS (id_paciente, data_avaliacao, hipotese_diagnostica, alteracao, objetivo_especifico, estrategia,
                         situacao, id_pessoa_criacao, data_hora_criacao, id_professor_aprovacao, data_hora_aprovacao)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [dados.id_paciente, ...CAMPOS.map((c) => dados[c] ?? null), dados.situacao, dados.id_pessoa_criacao,
        dados.data_hora_criacao, dados.id_professor_aprovacao, dados.data_hora_aprovacao],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(idPtg, dados, conexao) {
    await db.query(
      `UPDATE PTGS
          SET data_avaliacao = ?, hipotese_diagnostica = ?, alteracao = ?, objetivo_especifico = ?, estrategia = ?,
              situacao = ?, id_pessoa_ultima_alteracao = ?, data_hora_ultima_alteracao = ?,
              id_professor_aprovacao = ?, data_hora_aprovacao = ?
        WHERE id_ptg = ?`,
      [...CAMPOS.map((c) => dados[c] ?? null), dados.situacao, dados.id_pessoa_ultima_alteracao, dados.data_hora_ultima_alteracao,
        dados.id_professor_aprovacao, dados.data_hora_aprovacao, idPtg],
      conexao,
    );
  },
};

module.exports = ptgsRepository;
