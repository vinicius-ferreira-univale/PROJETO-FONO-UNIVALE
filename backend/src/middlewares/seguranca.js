// Proteções gerais da API (etapa 11.1, docs/seguranca.md), sem dependência extra.
const env = require('../config/env');
const { AppError } = require('../shared/errors');

/**
 * Cabeçalhos de segurança em toda resposta da API.
 * A API não envia cabeçalhos CORS: só o próprio site (mesma origem) consegue chamá-la pelo navegador.
 */
function cabecalhosSeguranca(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Resource-Policy': 'same-origin',
    // Dados de saúde (LGPD): nem o navegador nem proxies guardam respostas da API.
    'Cache-Control': 'no-store',
    Pragma: 'no-cache',
  });
  if (env.producao) res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
}

/**
 * Limite geral de requisições por IP (janela fixa, em memória).
 * Generoso para o uso normal da clínica; corta robôs e laços de erro. Com mais de uma instância da API,
 * trocar por armazenamento compartilhado (mesma observação do limite de login).
 */
function limiteRequisicoes({ maximo = 600, janelaMs = 60 * 1000 } = {}) {
  const contagens = new Map(); // ip → { quantidade, ate }
  const limpeza = setInterval(() => {
    const agora = Date.now();
    for (const [ip, c] of contagens) if (c.ate < agora) contagens.delete(ip);
  }, janelaMs);
  limpeza.unref(); // não segura o processo aberto

  return (req, res, next) => {
    const agora = Date.now();
    const ip = req.ip || 'desconhecido';
    let atual = contagens.get(ip);
    if (!atual || atual.ate < agora) {
      atual = { quantidade: 0, ate: agora + janelaMs };
      contagens.set(ip, atual);
    }
    atual.quantidade += 1;
    if (atual.quantidade > maximo) {
      res.set('Retry-After', String(Math.ceil((atual.ate - agora) / 1000)));
      return next(new AppError('Muitas requisições em pouco tempo. Aguarde um instante.', 429, 'MUITAS_REQUISICOES'));
    }
    return next();
  };
}

module.exports = { cabecalhosSeguranca, limiteRequisicoes };
