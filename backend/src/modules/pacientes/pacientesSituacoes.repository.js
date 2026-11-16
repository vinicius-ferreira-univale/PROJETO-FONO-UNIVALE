// Histórico de situação do paciente (RN11): anterior, nova, motivo, quem e quando.
const db = require('../../config/db');
const { agora } = require('../../shared/utils/datas');

const pacientesSituacoesRepository = {
  async historico(idPaciente, conexao) {
    return db.query(
      `SELECT h.id_paciente_situacao_historico, h.situacao_anterior, h.situacao_nova, h.motivo, h.data_hora,
              pe.nome_completo AS registrado_por
         FROM PACIENTES_SITUACOES_HISTORICOS h
         JOIN PESSOAS pe ON pe.id_pessoa = h.id_pessoa_registro
        WHERE h.id_paciente = ?
        ORDER BY h.data_hora DESC, h.id_paciente_situacao_historico DESC`,
      [idPaciente],
      conexao,
    );
  },

  async inserir({ id_paciente, situacao_anterior, situacao_nova, motivo, id_pessoa_registro }, conexao) {
    const resultado = await db.query(
      `INSERT INTO PACIENTES_SITUACOES_HISTORICOS (id_paciente, situacao_anterior, situacao_nova, motivo, id_pessoa_registro, data_hora)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_paciente, situacao_anterior, situacao_nova, motivo, id_pessoa_registro, agora()],
      conexao,
    );
    return resultado.insertId;
  },

  /** Trava a linha do paciente para mudar a situação (evita duas mudanças ao mesmo tempo). */
  async travarSituacao(idPaciente, conexao) {
    const [linha] = await db.query('SELECT p.situacao FROM PACIENTES p WHERE p.id_paciente = ? FOR UPDATE', [idPaciente], conexao);
    return linha?.situacao ?? null;
  },

  async gravarSituacao(idPaciente, situacao, conexao) {
    await db.query('UPDATE PACIENTES SET situacao = ? WHERE id_paciente = ?', [situacao, idPaciente], conexao);
  },
};

module.exports = pacientesSituacoesRepository;
