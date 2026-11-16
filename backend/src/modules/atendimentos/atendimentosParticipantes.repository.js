// Equipe do atendimento (RF16). Regras de tipo/unicidade garantidas pelo banco (RN16–RN18, RN21).
const db = require('../../config/db');

const atendimentosParticipantesRepository = {
  async listar(idAtendimento, conexao) {
    return db.query(
      `SELECT ap.id_atendimento_participante, ap.id_aluno, ap.id_professor, ap.tipo_participacao, ap.autor_evolucao, ap.observacao,
              COALESCE(pa.nome_completo, pp.nome_completo) AS nome, al.ra, pr.registro_crfa
         FROM ATENDIMENTOS_PARTICIPANTES ap
         LEFT JOIN ALUNOS al ON al.id_aluno = ap.id_aluno
         LEFT JOIN PESSOAS pa ON pa.id_pessoa = al.id_pessoa
         LEFT JOIN PROFESSORES pr ON pr.id_professor = ap.id_professor
         LEFT JOIN PESSOAS pp ON pp.id_pessoa = pr.id_pessoa
        WHERE ap.id_atendimento = ?
        ORDER BY FIELD(ap.tipo_participacao, 'SUPERVISIONOU', 'EXECUTOU', 'ACOMPANHOU'), nome`,
      [idAtendimento],
      conexao,
    );
  },

  async buscar(idAtendimento, idParticipante, conexao) {
    const [linha] = await db.query(
      `SELECT ap.id_atendimento_participante, ap.id_aluno, ap.id_professor, ap.tipo_participacao, ap.autor_evolucao, ap.observacao
         FROM ATENDIMENTOS_PARTICIPANTES ap WHERE ap.id_atendimento = ? AND ap.id_atendimento_participante = ?`,
      [idAtendimento, idParticipante],
      conexao,
    );
    return linha || null;
  },

  async inserir({ id_atendimento, id_aluno, id_professor, tipo_participacao, observacao }, conexao) {
    const resultado = await db.query(
      `INSERT INTO ATENDIMENTOS_PARTICIPANTES (id_atendimento, id_aluno, id_professor, tipo_participacao, observacao)
       VALUES (?, ?, ?, ?, ?)`,
      [id_atendimento, id_aluno ?? null, id_professor ?? null, tipo_participacao, observacao ?? null],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(idParticipante, { tipo_participacao, observacao }, conexao) {
    await db.query(
      'UPDATE ATENDIMENTOS_PARTICIPANTES SET tipo_participacao = ?, observacao = ? WHERE id_atendimento_participante = ?',
      [tipo_participacao, observacao ?? null, idParticipante],
      conexao,
    );
  },

  async remover(idParticipante, conexao) {
    await db.query('DELETE FROM ATENDIMENTOS_PARTICIPANTES WHERE id_atendimento_participante = ?', [idParticipante], conexao);
  },

  async temSupervisor(idAtendimento, conexao) {
    const [linha] = await db.query(
      "SELECT 1 AS ok FROM ATENDIMENTOS_PARTICIPANTES ap WHERE ap.id_atendimento = ? AND ap.tipo_participacao = 'SUPERVISIONOU'",
      [idAtendimento],
      conexao,
    );
    return Boolean(linha);
  },

  /** Marca quem escreveu a evolução (RF24): os informados ficam 1; os demais do atendimento, 0. */
  async marcarAutores(idAtendimento, idsParticipantes, conexao) {
    await db.query('UPDATE ATENDIMENTOS_PARTICIPANTES SET autor_evolucao = 0 WHERE id_atendimento = ?', [idAtendimento], conexao);
    if (!idsParticipantes.length) return;
    await db.query(
      `UPDATE ATENDIMENTOS_PARTICIPANTES SET autor_evolucao = 1
        WHERE id_atendimento = ? AND id_atendimento_participante IN (${idsParticipantes.map(() => '?').join(', ')})`,
      [idAtendimento, ...idsParticipantes],
      conexao,
    );
  },
};

module.exports = atendimentosParticipantesRepository;
