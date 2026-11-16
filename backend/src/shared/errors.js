// Erros de negócio: services lançam estes erros; o errorHandler global responde.
// Nunca retornar { erro } nem fazer res.status(500) em service/controller.

class AppError extends Error {
  /**
   * @param {string} message  mensagem em português, pronta para a tela
   * @param {number} status   código HTTP
   * @param {string} [code]   código estável para o front (ex.: 'NAO_ENCONTRADO')
   * @param {*}      [details] detalhes (ex.: campos inválidos)
   */
  constructor(message, status = 400, code = undefined, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const badRequest = (message = 'Requisição inválida.', details) => new AppError(message, 400, 'REQUISICAO_INVALIDA', details);
const unauthorized = (message = 'Faça login para continuar.') => new AppError(message, 401, 'NAO_AUTENTICADO');
const forbidden = (message = 'Você não tem permissão para esta ação.') => new AppError(message, 403, 'SEM_PERMISSAO');
const notFound = (message = 'Registro não encontrado.') => new AppError(message, 404, 'NAO_ENCONTRADO');
const conflict = (message = 'Conflito com dados existentes.', details) => new AppError(message, 409, 'CONFLITO', details);

module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict };
