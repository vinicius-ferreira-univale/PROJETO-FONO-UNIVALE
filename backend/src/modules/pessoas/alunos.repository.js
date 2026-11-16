const db = require('../../config/db');

const alunosRepository = {
  /** Professores ativos para escolher (supervisor do atendimento). Fica aqui para não criar um módulo só de leitura. */
  async opcoesProfessores(busca, limite = 20) {
    const params = [];
    let filtro = '';
    if (busca) {
      filtro = 'AND (pe.nome_completo LIKE ? OR pr.registro_crfa LIKE ?)';
      params.push(`%${busca}%`, `%${busca}%`);
    }
    return db.query(
      `SELECT pr.id_professor, pr.registro_crfa, pe.nome_completo
         FROM PROFESSORES pr
         JOIN PESSOAS pe ON pe.id_pessoa = pr.id_pessoa
        WHERE pr.situacao = 'ATIVO' ${filtro}
        ORDER BY pe.nome_completo
        LIMIT ?`,
      [...params, limite],
    );
  },

  /** Alunos ativos para escolher numa lista (nome, RA). */
  async opcoes(busca, limite = 20) {
    const params = [];
    let filtro = '';
    if (busca) {
      filtro = 'AND (pe.nome_completo LIKE ? OR al.ra LIKE ?)';
      params.push(`%${busca}%`, `%${busca}%`);
    }
    return db.query(
      `SELECT al.id_aluno, al.ra, pe.nome_completo
         FROM ALUNOS al
         JOIN PESSOAS pe ON pe.id_pessoa = al.id_pessoa
        WHERE al.situacao = 'ATIVO' ${filtro}
        ORDER BY pe.nome_completo
        LIMIT ?`,
      [...params, limite],
    );
  },

  async buscarPorId(idAluno, conexao) {
    const [linha] = await db.query(
      `SELECT al.id_aluno, al.ra, al.situacao, pe.nome_completo
         FROM ALUNOS al JOIN PESSOAS pe ON pe.id_pessoa = al.id_pessoa
        WHERE al.id_aluno = ?`,
      [idAluno],
      conexao,
    );
    return linha || null;
  },
};

module.exports = alunosRepository;
