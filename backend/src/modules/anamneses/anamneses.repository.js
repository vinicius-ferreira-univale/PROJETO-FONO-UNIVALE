const db = require('../../config/db');

const SELECT_ANAMNESE = `
  SELECT n.id_anamnese, n.id_paciente, n.id_atendimento, n.tipo_formulario, n.versao_formulario, n.data_avaliacao,
         n.queixa_principal, n.encaminhado_por, n.resposta, n.situacao,
         n.id_pessoa_criacao, n.data_hora_criacao, n.id_pessoa_ultima_alteracao, n.data_hora_ultima_alteracao,
         n.id_professor_aprovacao, n.data_hora_aprovacao,
         n.motivo_inativacao, n.id_pessoa_inativacao, n.data_hora_inativacao,
         pc.nome_completo AS criado_por, pu.nome_completo AS alterado_por, pa.nome_completo AS aprovado_por,
         pi.nome_completo AS inativado_por
    FROM ANAMNESES n
    JOIN PESSOAS pc ON pc.id_pessoa = n.id_pessoa_criacao
    LEFT JOIN PESSOAS pu ON pu.id_pessoa = n.id_pessoa_ultima_alteracao
    LEFT JOIN PROFESSORES pr ON pr.id_professor = n.id_professor_aprovacao
    LEFT JOIN PESSOAS pa ON pa.id_pessoa = pr.id_pessoa
    LEFT JOIN PESSOAS pi ON pi.id_pessoa = n.id_pessoa_inativacao`;

/** mysql2 devolve JSON já como objeto; garante objeto mesmo se vier texto. */
function comResposta(linha) {
  if (!linha) return null;
  return { ...linha, resposta: typeof linha.resposta === 'string' ? JSON.parse(linha.resposta) : (linha.resposta || {}) };
}

const anamnesesRepository = {
  async listarDoPaciente(idPaciente) {
    return db.query(
      `SELECT n.id_anamnese, n.tipo_formulario, n.versao_formulario, n.data_avaliacao, n.queixa_principal, n.situacao,
              n.id_atendimento, pc.nome_completo AS criado_por
         FROM ANAMNESES n
         JOIN PESSOAS pc ON pc.id_pessoa = n.id_pessoa_criacao
        WHERE n.id_paciente = ?
        ORDER BY n.data_avaliacao DESC, n.id_anamnese DESC`,
      [idPaciente],
    );
  },

  async buscarPorId(idAnamnese, conexao) {
    const [linha] = await db.query(`${SELECT_ANAMNESE} WHERE n.id_anamnese = ?`, [idAnamnese], conexao);
    return comResposta(linha);
  },

  async travar(idAnamnese, conexao) {
    const [linha] = await db.query(
      `SELECT n.id_anamnese, n.id_paciente, n.tipo_formulario, n.versao_formulario, n.data_avaliacao, n.resposta, n.situacao,
              n.id_professor_aprovacao, n.data_hora_aprovacao
         FROM ANAMNESES n WHERE n.id_anamnese = ? FOR UPDATE`,
      [idAnamnese],
      conexao,
    );
    return comResposta(linha);
  },

  /** Atendimento ligado precisa ser do mesmo paciente (RN43, garantido aqui pela API). */
  async atendimentoDoPaciente(idAtendimento, idPaciente, conexao) {
    const [linha] = await db.query('SELECT 1 AS ok FROM ATENDIMENTOS a WHERE a.id_atendimento = ? AND a.id_paciente = ?', [idAtendimento, idPaciente], conexao);
    return Boolean(linha);
  },

  async inserir(d, conexao) {
    const resultado = await db.query(
      `INSERT INTO ANAMNESES (id_paciente, id_atendimento, tipo_formulario, versao_formulario, data_avaliacao, queixa_principal,
                              encaminhado_por, resposta, situacao, id_pessoa_criacao, data_hora_criacao, id_professor_aprovacao, data_hora_aprovacao)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.id_paciente, d.id_atendimento ?? null, d.tipo_formulario, d.versao_formulario, d.data_avaliacao, d.queixa_principal ?? null,
        d.encaminhado_por ?? null, JSON.stringify(d.resposta), d.situacao, d.id_pessoa_criacao, d.data_hora_criacao,
        d.id_professor_aprovacao, d.data_hora_aprovacao],
      conexao,
    );
    return resultado.insertId;
  },

  /** Inativação: só muda a situação e grava motivo, quem e quando (o conteúdo e a aprovação ficam como estavam). */
  async inativar(idAnamnese, d, conexao) {
    await db.query(
      `UPDATE ANAMNESES
          SET situacao = 'INATIVO', motivo_inativacao = ?, id_pessoa_inativacao = ?, data_hora_inativacao = ?
        WHERE id_anamnese = ?`,
      [d.motivo_inativacao, d.id_pessoa_inativacao, d.data_hora_inativacao, idAnamnese],
      conexao,
    );
  },

  async atualizar(idAnamnese, d, conexao) {
    await db.query(
      `UPDATE ANAMNESES
          SET data_avaliacao = ?, queixa_principal = ?, encaminhado_por = ?, resposta = ?, situacao = ?,
              id_pessoa_ultima_alteracao = ?, data_hora_ultima_alteracao = ?, id_professor_aprovacao = ?, data_hora_aprovacao = ?
        WHERE id_anamnese = ?`,
      [d.data_avaliacao, d.queixa_principal ?? null, d.encaminhado_por ?? null, JSON.stringify(d.resposta), d.situacao,
        d.id_pessoa_ultima_alteracao, d.data_hora_ultima_alteracao, d.id_professor_aprovacao, d.data_hora_aprovacao, idAnamnese],
      conexao,
    );
  },
};

module.exports = anamnesesRepository;
