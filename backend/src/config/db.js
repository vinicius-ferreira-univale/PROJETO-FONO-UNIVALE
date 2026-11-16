// Acesso ao MySQL: um pool para a API inteira.
// SQL sempre parametrizado (?). Repositories recebem `conexao` opcional para participar de uma transação.
const mysql = require('mysql2/promise');
const env = require('./env');

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.porta,
  user: env.db.usuario,
  password: env.db.senha,
  database: env.db.nome,
  // Mesma collation do banco (01_schema.sql); outra causa "Illegal mix of collations".
  charset: 'utf8mb4_0900_ai_ci',
  // DATETIME gravado no horário de Brasília (RNF08).
  timezone: '-03:00',
  // DATE/DATETIME voltam como texto ('2026-11-12', '2026-11-12 14:00:00'):
  // evita o JavaScript mudar o dia por causa do fuso. Formatação fica no front (lib/format).
  dateStrings: true,
  decimalNumbers: true,
  connectionLimit: 10,
  waitForConnections: true,
});

/**
 * Executa um SQL e devolve as linhas (SELECT) ou o resultado (INSERT/UPDATE).
 * @param {string} sql        com placeholders `?`
 * @param {Array}  [params]
 * @param {object} [conexao]  conexão da transação, quando houver
 */
async function query(sql, params = [], conexao = pool) {
  const [resultado] = await conexao.query(sql, params);
  return resultado;
}

/**
 * Roda `fn(conexao)` numa transação: COMMIT se terminar, ROLLBACK se lançar erro.
 * Uso: await withTransaction(async (cx) => { await repoA.inserir(dados, cx); await repoB.atualizar(x, cx); });
 */
async function withTransaction(fn) {
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    const resultado = await fn(conexao);
    await conexao.commit();
    return resultado;
  } catch (erro) {
    try {
      await conexao.rollback();
    } catch {
      // A conexão pode ter caído; o erro original é o que importa.
    }
    throw erro;
  } finally {
    conexao.release();
  }
}

/** true se o banco responde; usado pelo /api/health. */
async function bancoDisponivel() {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

async function encerrar() {
  await pool.end();
}

module.exports = { pool, query, withTransaction, bancoDisponivel, encerrar };
