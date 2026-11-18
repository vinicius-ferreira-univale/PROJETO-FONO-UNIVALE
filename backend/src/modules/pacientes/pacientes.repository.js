const db = require('../../config/db');
const { escolher } = require('../../shared/utils/objetos');

const CAMPOS = ['cod_prontuario', 'local_fisico_prontuario', 'cns'];

// Paciente + dados de pessoa + aluno responsável atual (para lista e ficha).
const SELECT_PACIENTE = `
  SELECT pc.id_paciente, pc.id_pessoa, pc.cod_prontuario, pc.local_fisico_prontuario, pc.cns, pc.situacao,
         pe.nome_completo, pe.cpf, pe.data_nascimento, pe.email, pe.telefone, pe.whatsapp, pe.instagram, pe.data_hora_cadastro,
         al.id_aluno AS id_aluno_responsavel, pal.nome_completo AS aluno_responsavel
    FROM PACIENTES pc
    JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa
    LEFT JOIN PACIENTES_ALUNOS pa ON pa.id_paciente = pc.id_paciente AND pa.responsavel_atual = 1
    LEFT JOIN ALUNOS al ON al.id_aluno = pa.id_aluno
    LEFT JOIN PESSOAS pal ON pal.id_pessoa = al.id_pessoa`;

const pacientesRepository = {
  CAMPOS,

  /**
   * @param {{ escopo: {sql, params}, busca?: string, situacao?: string, limite: number, deslocamento: number }} filtros
   */
  async listar({ escopo, busca, situacao, limite, deslocamento }) {
    const condicoes = [escopo.sql];
    const params = [...escopo.params];
    if (busca) {
      const termo = `%${busca}%`;
      const digitos = busca.replace(/\D/g, '');
      condicoes.push(`(pe.nome_completo LIKE ? OR pc.cod_prontuario LIKE ?${digitos ? ' OR pe.cpf LIKE ? OR pc.cns LIKE ?' : ''})`);
      params.push(termo, termo);
      if (digitos) params.push(`%${digitos}%`, `%${digitos}%`);
    }
    if (situacao) {
      condicoes.push('pc.situacao = ?');
      params.push(situacao);
    }
    const where = condicoes.join(' AND ');
    const [{ total }] = await db.query(
      `SELECT COUNT(*) AS total FROM PACIENTES pc JOIN PESSOAS pe ON pe.id_pessoa = pc.id_pessoa WHERE ${where}`,
      params,
    );
    const itens = await db.query(
      `${SELECT_PACIENTE} WHERE ${where} ORDER BY pe.nome_completo, pc.cod_prontuario LIMIT ? OFFSET ?`,
      [...params, limite, deslocamento],
    );
    return { itens, total };
  },

  /** Trava a linha do paciente até o fim da transação (ex.: sequência da pasta do Drive, RN42). */
  async travar(idPaciente, conexao) {
    await db.query('SELECT pc.id_paciente FROM PACIENTES pc WHERE pc.id_paciente = ? FOR UPDATE', [idPaciente], conexao);
  },

  async buscarPorId(idPaciente, conexao) {
    const [linha] = await db.query(`${SELECT_PACIENTE} WHERE pc.id_paciente = ?`, [idPaciente], conexao);
    return linha || null;
  },

  async inserir(idPessoa, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const resultado = await db.query(
      'INSERT INTO PACIENTES (id_pessoa, cod_prontuario, local_fisico_prontuario, cns) VALUES (?, ?, ?, ?)',
      [idPessoa, linha.cod_prontuario || null, linha.local_fisico_prontuario ?? null, linha.cns ?? null],
      conexao,
    );
    return resultado.insertId;
  },

  async atualizar(idPaciente, dados, conexao) {
    const linha = escolher(dados, CAMPOS);
    const colunas = Object.keys(linha);
    if (!colunas.length) return;
    await db.query(
      `UPDATE PACIENTES SET ${colunas.map((c) => `${c} = ?`).join(', ')} WHERE id_paciente = ?`,
      [...colunas.map((c) => linha[c]), idPaciente],
      conexao,
    );
  },
};

module.exports = pacientesRepository;
