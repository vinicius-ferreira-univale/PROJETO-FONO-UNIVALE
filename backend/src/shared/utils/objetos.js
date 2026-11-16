/**
 * Junta os campos enviados sobre o registro existente, ignorando os que vieram `undefined`.
 * Uso em atualizações (PUT/PATCH): envio parcial não apaga campos. `null` explícito apaga.
 */
function mergeDefined(existente, novo) {
  const resultado = { ...existente };
  for (const [chave, valor] of Object.entries(novo || {})) {
    if (valor !== undefined) resultado[chave] = valor;
  }
  return resultado;
}

/** Copia só as chaves permitidas (evita gravar campo que não deveria vir do cliente). */
function escolher(objeto, chaves) {
  const resultado = {};
  for (const chave of chaves) {
    if (objeto[chave] !== undefined) resultado[chave] = objeto[chave];
  }
  return resultado;
}

module.exports = { mergeDefined, escolher };
