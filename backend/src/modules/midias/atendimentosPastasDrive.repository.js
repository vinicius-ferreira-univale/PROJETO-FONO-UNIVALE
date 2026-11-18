const db = require('../../config/db');

const CAMPOS = `p.id_atendimento_pasta_drive, p.id_atendimento, p.id_paciente, p.sequencia, p.drive_folder_id, p.drive_folder_url,
                p.nome_pasta, p.id_pessoa_criacao, p.data_hora_criacao, pe.nome_completo AS criado_por`;

const atendimentosPastasDriveRepository = {
  async buscarPorAtendimento(idAtendimento, conexao) {
    const [linha] = await db.query(
      `SELECT ${CAMPOS}
         FROM ATENDIMENTOS_PASTAS_DRIVE p
         JOIN PESSOAS pe ON pe.id_pessoa = p.id_pessoa_criacao
        WHERE p.id_atendimento = ?`,
      [idAtendimento],
      conexao,
    );
    return linha || null;
  },

  /** C7: próxima sequência do paciente. Use DENTRO da transação, com o paciente já travado. */
  async proximaSequencia(idPaciente, conexao) {
    const [linha] = await db.query(
      'SELECT COALESCE(MAX(p.sequencia), 0) + 1 AS proxima_sequencia FROM ATENDIMENTOS_PASTAS_DRIVE p WHERE p.id_paciente = ? FOR UPDATE',
      [idPaciente],
      conexao,
    );
    return Number(linha.proxima_sequencia);
  },

  async inserir({ id_atendimento, id_paciente, sequencia, drive_folder_id, drive_folder_url, nome_pasta, id_pessoa_criacao }, conexao) {
    const resultado = await db.query(
      `INSERT INTO ATENDIMENTOS_PASTAS_DRIVE
         (id_atendimento, id_paciente, sequencia, drive_folder_id, drive_folder_url, nome_pasta, id_pessoa_criacao)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id_atendimento, id_paciente, sequencia, drive_folder_id, drive_folder_url, nome_pasta, id_pessoa_criacao],
      conexao,
    );
    return resultado.insertId;
  },
};

module.exports = atendimentosPastasDriveRepository;
