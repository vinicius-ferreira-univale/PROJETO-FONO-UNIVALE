// Vínculo responsável ↔ paciente (N:N, com grau de parentesco). Paciente pode não ter responsável (RN08).
const db = require('../../config/db');

const responsaveisPacientesRepository = {
  /** Responsáveis de um paciente. */
  async listarDoPaciente(idPaciente, conexao) {
    return db.query(
      `SELECT rp.id_responsavel_paciente, rp.id_responsavel, rp.grau_parentesco, rp.observacao,
              r.situacao, pe.nome_completo, pe.cpf, pe.telefone, pe.whatsapp, pe.email
         FROM RESPONSAVEIS_PACIENTES rp
         JOIN RESPONSAVEIS r ON r.id_responsavel = rp.id_responsavel
         JOIN PESSOAS pe ON pe.id_pessoa = r.id_pessoa
        WHERE rp.id_paciente = ?
        ORDER BY pe.nome_completo`,
      [idPaciente],
      conexao,
    );
  },

  /** Pacientes de um responsável. */
  async listarDoResponsavel(idResponsavel, conexao) {
    return db.query(
      `SELECT rp.id_responsavel_paciente, rp.id_paciente, rp.grau_parentesco, pc.cod_prontuario, pe.nome_completo
         FROM RESPONSAVEIS_PACIENTES rp
         JOIN PACIENTES pc ON pc.id_paciente = rp.id_paciente
         JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa
        WHERE rp.id_responsavel = ?
        ORDER BY pe.nome_completo`,
      [idResponsavel],
      conexao,
    );
  },

  async buscarPorId(idVinculo, conexao) {
    const [linha] = await db.query(
      'SELECT id_responsavel_paciente, id_responsavel, id_paciente, grau_parentesco, observacao FROM RESPONSAVEIS_PACIENTES WHERE id_responsavel_paciente = ?',
      [idVinculo],
      conexao,
    );
    return linha || null;
  },

  async inserir({ id_responsavel, id_paciente, grau_parentesco, observacao }, conexao) {
    const resultado = await db.query(
      'INSERT INTO RESPONSAVEIS_PACIENTES (id_responsavel, id_paciente, grau_parentesco, observacao) VALUES (?, ?, ?, ?)',
      [id_responsavel, id_paciente, grau_parentesco ?? null, observacao ?? null],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(idVinculo, { grau_parentesco, observacao }, conexao) {
    await db.query(
      'UPDATE RESPONSAVEIS_PACIENTES SET grau_parentesco = ?, observacao = ? WHERE id_responsavel_paciente = ?',
      [grau_parentesco ?? null, observacao ?? null, idVinculo],
      conexao,
    );
  },

  async excluir(idVinculo, conexao) {
    await db.query('DELETE FROM RESPONSAVEIS_PACIENTES WHERE id_responsavel_paciente = ?', [idVinculo], conexao);
  },
};

module.exports = responsaveisPacientesRepository;
