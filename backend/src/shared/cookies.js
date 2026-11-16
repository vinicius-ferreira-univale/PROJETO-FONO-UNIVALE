// Leitura simples do cabeçalho Cookie (sem dependência extra).
function lerCookies(req) {
  const cabecalho = req.headers.cookie;
  if (!cabecalho) return {};
  const resultado = {};
  for (const parte of cabecalho.split(';')) {
    const i = parte.indexOf('=');
    if (i < 0) continue;
    const nome = parte.slice(0, i).trim();
    const valor = parte.slice(i + 1).trim();
    try {
      resultado[nome] = decodeURIComponent(valor);
    } catch {
      resultado[nome] = valor;
    }
  }
  return resultado;
}

module.exports = { lerCookies };
