// Tratamento único de erros: toda falha vira { error: { message, code?, details? } }.
const env = require('../config/env');
const { AppError } = require('../shared/errors');

function responder(res, status, message, code, details) {
  const error = { message };
  if (code) error.code = code;
  if (details !== undefined) error.details = details;
  return res.status(status).json({ error });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return responder(res, err.status, err.message, err.code, err.details);
  }

  // JSON mal formado no corpo da requisição.
  if (err.type === 'entity.parse.failed') {
    return responder(res, 400, 'O corpo da requisição não é um JSON válido.', 'JSON_INVALIDO');
  }
  if (err.type === 'entity.too.large') {
    return responder(res, 413, 'Os dados enviados são grandes demais.', 'MUITO_GRANDE');
  }

  console.error('[erro não tratado]', req.method, req.originalUrl, err);
  const mensagem = env.producao ? 'Erro interno. Tente de novo; se continuar, avise o suporte.' : err.message;
  return responder(res, 500, mensagem, 'ERRO_INTERNO');
}

/** Rota inexistente em /api. */
function naoEncontrado(req, res) {
  return responder(res, 404, 'Rota não encontrada.', 'NAO_ENCONTRADO');
}

module.exports = { errorHandler, naoEncontrado };
