// Equipe do atendimento (leitura). Montar a equipe entra na etapa 6.3.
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
};

module.exports = atendimentosParticipantesRepository;
