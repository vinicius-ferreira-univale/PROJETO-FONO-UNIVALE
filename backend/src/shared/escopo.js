// Escopo das permissões sobre pacientes (RN07): TODOS = qualquer paciente; VINCULADOS = só os de VW_ACESSO_ALUNO_PACIENTE.
// Vale para pacientes, atendimentos, documentos e mídias — sempre pelo paciente.
const db = require('../config/db');
const { forbidden, notFound } = require('./errors');

const COLUNA_VALIDA = /^[a-z_]+(\.[a-z_]+)?$/; // a coluna vem do código, nunca do cliente

/**
 * Trecho de WHERE para restringir uma consulta aos pacientes que o usuário pode ver.
 *   const escopo = filtroEscopoPaciente(req.usuario, 'PACIENTE_VER', 'p.id_paciente');
 *   db.query(`SELECT … FROM PACIENTES p WHERE ${escopo.sql} AND …`, [...escopo.params, …]);
 * @returns {{ sql: string, params: Array }}
 */
function filtroEscopoPaciente(usuario, codigo, coluna = 'id_paciente') {
  if (!COLUNA_VALIDA.test(coluna)) throw new Error(`Coluna inválida para escopo: ${coluna}`);
  const escopo = usuario?.permissoes?.[codigo];
  if (!escopo) throw forbidden();
  if (escopo === 'TODOS') return { sql: '1 = 1', params: [] };
  // VINCULADOS só faz sentido para aluno; outro perfil com VINCULADOS não vê ninguém.
  if (usuario.perfil !== 'ALUNO') return { sql: '1 = 0', params: [] };
  return {
    sql: `${coluna} IN (SELECT v.id_paciente FROM VW_ACESSO_ALUNO_PACIENTE v WHERE v.id_aluno = ?)`,
    params: [usuario.id_categoria],
  };
}

/**
 * Garante que o usuário pode acessar este paciente. Responde 404 (não 403) para não revelar que o paciente existe.
 */
async function exigirAcessoPaciente(usuario, codigo, idPaciente, conexao) {
  const escopo = filtroEscopoPaciente(usuario, codigo, 'p.id_paciente');
  const [linha] = await db.query(
    `SELECT 1 AS ok FROM PACIENTES p WHERE p.id_paciente = ? AND ${escopo.sql}`,
    [idPaciente, ...escopo.params],
    conexao,
  );
  if (!linha) throw notFound('Paciente não encontrado.');
}

module.exports = { filtroEscopoPaciente, exigirAcessoPaciente };
