// Senhas: só o hash bcrypt vai para o banco (RNF03). Nunca registrar a senha em log.
const bcrypt = require('bcryptjs');

const CUSTO = 10;

/** Gera o hash bcrypt de uma senha. */
function gerarHash(senha) {
  return bcrypt.hash(senha, CUSTO);
}

/** true se a senha confere com o hash guardado. */
async function conferir(senha, hash) {
  if (!senha || !hash) return false;
  try {
    return await bcrypt.compare(senha, hash);
  } catch {
    return false; // hash em formato inválido (ex.: marcador TROCAR_HASH)
  }
}

module.exports = { gerarHash, conferir, CUSTO };
