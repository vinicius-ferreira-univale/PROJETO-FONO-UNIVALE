const db = require('../../config/db');

// Atendimento + paciente + clínicas (texto) + professor responsável (SUPERVISIONOU).
const SELECT_ATENDIMENTO = `
  SELECT a.id_atendimento, a.id_paciente, a.data_hora_agendada, a.data_hora_atendimento, a.situacao,
         a.falta_justificada, a.justificativa_situacao, a.id_pessoa_situacao, a.data_hora_situacao,
         pe.nome_completo AS paciente, pc.cod_prontuario,
         (SELECT GROUP_CONCAT(c.clinica ORDER BY c.clinica SEPARATOR ', ')
            FROM ATENDIMENTOS_CLINICAS ac JOIN CLINICAS c ON c.id_clinica = ac.id_clinica
           WHERE ac.id_atendimento = a.id_atendimento) AS clinicas,
         (SELECT pp.nome_completo
            FROM ATENDIMENTOS_PARTICIPANTES ap
            JOIN PROFESSORES pr ON pr.id_professor = ap.id_professor
            JOIN PESSOAS pp ON pp.id_pessoa = pr.id_pessoa
           WHERE ap.id_atendimento = a.id_atendimento AND ap.tipo_participacao = 'SUPERVISIONOU') AS professor_responsavel
    FROM ATENDIMENTOS a
    JOIN PACIENTES pc ON pc.id_paciente = a.id_paciente
    JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa`;

const atendimentosRepository = {
  /**
   * Agenda de um período, já filtrada pelo escopo do usuário (pelo paciente).
   * @param {{ escopo, inicio, fim, idClinica?, idProfessor?, idAluno?, idPaciente?, situacao? }} f
   */
  async listar(f) {
    const condicoes = [f.escopo.sql, 'a.data_hora_agendada BETWEEN ? AND ?'];
    const params = [...f.escopo.params, f.inicio, f.fim];
    if (f.idPaciente) { condicoes.push('a.id_paciente = ?'); params.push(f.idPaciente); }
    if (f.situacao) { condicoes.push('a.situacao = ?'); params.push(f.situacao); }
    if (f.idClinica) {
      condicoes.push('EXISTS (SELECT 1 FROM ATENDIMENTOS_CLINICAS fc WHERE fc.id_atendimento = a.id_atendimento AND fc.id_clinica = ?)');
      params.push(f.idClinica);
    }
    if (f.idProfessor) {
      condicoes.push('EXISTS (SELECT 1 FROM ATENDIMENTOS_PARTICIPANTES fp WHERE fp.id_atendimento = a.id_atendimento AND fp.id_professor = ?)');
      params.push(f.idProfessor);
    }
    if (f.idAluno) {
      condicoes.push('EXISTS (SELECT 1 FROM ATENDIMENTOS_PARTICIPANTES fa WHERE fa.id_atendimento = a.id_atendimento AND fa.id_aluno = ?)');
      params.push(f.idAluno);
    }
    return db.query(`${SELECT_ATENDIMENTO} WHERE ${condicoes.join(' AND ')} ORDER BY a.data_hora_agendada, pe.nome_completo`, params);
  },

  async buscarPorId(idAtendimento, conexao) {
    const [linha] = await db.query(`${SELECT_ATENDIMENTO} WHERE a.id_atendimento = ?`, [idAtendimento], conexao);
    return linha || null;
  },

  /** Situação atual travada para mudar (use dentro da transação). */
  async situacaoParaAlterar(idAtendimento, conexao) {
    const [linha] = await db.query(
      'SELECT a.id_atendimento, a.id_paciente, a.situacao, a.data_hora_agendada FROM ATENDIMENTOS a WHERE a.id_atendimento = ? FOR UPDATE',
      [idAtendimento],
      conexao,
    );
    return linha || null;
  },

  async inserir({ id_paciente, data_hora_agendada }, conexao) {
    const resultado = await db.query(
      "INSERT INTO ATENDIMENTOS (id_paciente, data_hora_agendada, situacao) VALUES (?, ?, 'AGENDADO')",
      [id_paciente, data_hora_agendada],
      conexao,
    );
    return resultado.insertId;
  },

  /** Cancelado/remarcado: registra quem, quando e o motivo (RN23). */
  async encerrarSemAtendimento(idAtendimento, { situacao, justificativa, idPessoa, dataHora }, conexao) {
    await db.query(
      `UPDATE ATENDIMENTOS SET situacao = ?, justificativa_situacao = ?, id_pessoa_situacao = ?, data_hora_situacao = ?
        WHERE id_atendimento = ?`,
      [situacao, justificativa ?? null, idPessoa, dataHora, idAtendimento],
      conexao,
    );
  },
};

module.exports = atendimentosRepository;
