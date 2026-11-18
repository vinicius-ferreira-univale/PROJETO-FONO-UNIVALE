const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const responsaveisService = require('./responsaveis.service');

const responsaveisController = {
  async listar(req, res) {
    const { itens, meta } = await responsaveisService.listar(req.validado.query);
    return ok(res, itens, { meta });
  },

  async obter(req, res) {
    return ok(res, await responsaveisService.obter(req.validado.params.id, auditoria.contexto(req)));
  },

  async criar(req, res) {
    return created(res, await responsaveisService.criar(req.body, auditoria.contexto(req)), { message: 'Responsável cadastrado.' });
  },

  async atualizar(req, res) {
    return ok(res, await responsaveisService.atualizar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Responsável atualizado.' });
  },
};

module.exports = responsaveisController;
