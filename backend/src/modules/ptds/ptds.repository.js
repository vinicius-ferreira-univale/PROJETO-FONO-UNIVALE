const db = require('../../config/db');

const CAMPOS = ['diagnostico_fonoaudiologico', 'alteracao', 'objetivo_especifico', 'estrategia', 'resultado', 'referencia'];

const SELECT_PTD = `
  SELECT t.id_ptd, t.id_atendimento, t.diagnostico_fonoaudiologico, t.alteracao, t.objetivo_especifico, t.estrategia,
         t.resultado, t.referencia, t.situacao,
         t.id_pessoa_criacao, t.data_hora_criacao, t.id_pessoa_ultima_alteracao, t.data_hora_ultima_alteracao,
         t.id_professor_aprovacao, t.data_hora_aprovacao,
         pc.nome_completo AS criado_por, pu.nome_completo AS alterado_por, pa.nome_completo AS aprovado_por
    FROM PTDS t
    JOIN PESSOAS pc ON pc.id_pessoa = t.id_pessoa_criacao
    LEFT JOIN PESSOAS pu ON pu.id_pessoa = t.id_pessoa_ultima_alteracao
    LEFT JOIN PROFESSORES pr ON pr.id_professor = t.id_professor_aprovacao
    LEFT JOIN PESSOAS pa ON pa.id_pessoa = pr.id_pessoa`;

const ptdsRepository = {
  CAMPOS,

  async buscarPorAtendimento(idAtendimento, conexao) {
    const [linha] = await db.query(`${SELECT_PTD} WHERE t.id_atendimento = ?`, [idAtendimento], conexao);
    return linha || null;
  },

  async travarPorAtendimento(idAtendimento, conexao) {
    const [linha] = await db.query(
      `SELECT t.id_ptd, t.situacao, t.resultado, t.id_professor_aprovacao, t.data_hora_aprovacao,
              t.diagnostico_fonoaudiologico, t.alteracao, t.objetivo_especifico, t.estrategia, t.referencia
         FROM PTDS t WHERE t.id_atendimento = ? FOR UPDATE`,
      [idAtendimento],
      conexao,
    );
    return linha || null;
  },

  /** Data da avaliação do PTG do paciente (cabeçalho do PTD). */
  async dataAvaliacaoPtg(idPaciente, conexao) {
    const [linha] = await db.query('SELECT g.data_avaliacao FROM PTGS g WHERE g.id_paciente = ?', [idPaciente], conexao);
    return linha?.data_avaliacao ?? null;
  },

  async inserir(dados, conexao) {
    const resultado = await db.query(
      `INSERT INTO PTDS (id_atendimento, diagnostico_fonoaudiologico, alteracao, objetivo_especifico, estrategia, resultado, referencia,
                         situacao, id_pessoa_criacao, data_hora_criacao, id_professor_aprovacao, data_hora_aprovacao)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [dados.id_atendimento, ...CAMPOS.map((c) => dados[c] ?? null), dados.situacao, dados.id_pessoa_criacao,
        dados.data_hora_criacao, dados.id_professor_aprovacao, dados.data_hora_aprovacao],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(idPtd, dados, conexao) {
    await db.query(
      `UPDATE PTDS
          SET diagnostico_fonoaudiologico = ?, alteracao = ?, objetivo_especifico = ?, estrategia = ?, resultado = ?, referencia = ?,
              situacao = ?, id_pessoa_ultima_alteracao = ?, data_hora_ultima_alteracao = ?,
              id_professor_aprovacao = ?, data_hora_aprovacao = ?
        WHERE id_ptd = ?`,
      [...CAMPOS.map((c) => dados[c] ?? null), dados.situacao, dados.id_pessoa_ultima_alteracao, dados.data_hora_ultima_alteracao,
        dados.id_professor_aprovacao, dados.data_hora_aprovacao, idPtd],
      conexao,
    );
  },
};

module.exports = ptdsRepository;
