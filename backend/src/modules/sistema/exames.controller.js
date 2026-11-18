const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const examesService = require('./exames.service');

const examesController = {
  async opcoes(req, res) {
    return ok(res, await examesService.opcoes());
  },

  async listar(req, res) {
    return ok(res, await examesService.listar());
  },

  async criar(req, res) {
    return created(res, await examesService.criar(req.body, auditoria.contexto(req)), { message: 'Exame cadastrado.' });
  },

  async atualizar(req, res) {
    return ok(res, await examesService.atualizar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Exame atualizado.' });
  },

  async definirDaClinica(req, res) {
    const data = await examesService.definirDaClinica(req.validado.params.id, req.body.exames, auditoria.contexto(req));
    return ok(res, data, { message: 'Exames da clínica atualizados.' });
  },
};

module.exports = examesController;
