const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const modelosTextoService = require('./modelosTexto.service');

const modelosTextoController = {
  async listar(req, res) {
    return ok(res, await modelosTextoService.listar(req.usuario, req.validado.query));
  },

  async criar(req, res) {
    return created(res, await modelosTextoService.criar(req.body, auditoria.contexto(req)), { message: 'Modelo de texto criado.' });
  },

  async atualizar(req, res) {
    return ok(res, await modelosTextoService.atualizar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Modelo de texto atualizado.' });
  },
};

module.exports = modelosTextoController;
