// Aluno responsável pelo paciente, com histórico (RN09/RN10): no máximo um atual (uk_pacientes_alunos_um_atual).
const db = require('../../config/db');
const { agora } = require('../../shared/utils/datas');

const pacientesAlunosRepository = {
  async historico(idPaciente, conexao) {
    return db.query(
      `SELECT pa.id_paciente_aluno, pa.id_aluno, pa.data_inicio, pa.data_fim, pa.responsavel_atual, pa.motivo_alteracao,
              pa.data_hora_registro, al.ra, pe.nome_completo AS aluno, pr.nome_completo AS registrado_por
         FROM PACIENTES_ALUNOS pa
         JOIN ALUNOS al ON al.id_aluno = pa.id_aluno
         JOIN PESSOAS pe ON pe.id_pessoa = al.id_pessoa
         JOIN PESSOAS pr ON pr.id_pessoa = pa.id_pessoa_registro
        WHERE pa.id_paciente = ?
        ORDER BY pa.responsavel_atual DESC, pa.data_inicio DESC, pa.id_paciente_aluno DESC`,
      [idPaciente],
      conexao,
    );
  },

  /** Vínculo atual, travado para a troca (use dentro da transação). */
  async atualParaTroca(idPaciente, conexao) {
    const [linha] = await db.query(
      `SELECT pa.id_paciente_aluno, pa.id_aluno, pa.data_inicio
         FROM PACIENTES_ALUNOS pa
        WHERE pa.id_paciente = ? AND pa.responsavel_atual = 1
          FOR UPDATE`,
      [idPaciente],
      conexao,
    );
    return linha || null;
  },

  async encerrar(idVinculo, { dataFim, motivo }, conexao) {
    await db.query(
      'UPDATE PACIENTES_ALUNOS SET responsavel_atual = 0, data_fim = ?, motivo_alteracao = ? WHERE id_paciente_aluno = ?',
      [dataFim, motivo ?? null, idVinculo],
      conexao,
    );
  },

  async inserir({ id_paciente, id_aluno, data_inicio, id_pessoa_registro }, conexao) {
    const resultado = await db.query(
      `INSERT INTO PACIENTES_ALUNOS (id_paciente, id_aluno, data_inicio, responsavel_atual, id_pessoa_registro, data_hora_registro)
       VALUES (?, ?, ?, 1, ?, ?)`,
      [id_paciente, id_aluno, data_inicio, id_pessoa_registro, agora()],
      conexao,
    );
    return resultado.insertId;
  },
};

module.exports = pacientesAlunosRepository;
