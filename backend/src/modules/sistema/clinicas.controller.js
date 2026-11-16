const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const clinicasService = require('./clinicas.service');

const clinicasController = {
  async opcoes(req, res) {
    return ok(res, await clinicasService.opcoes());
  },

  async listar(req, res) {
    return ok(res, await clinicasService.listar());
  },

  async criar(req, res) {
    return created(res, await clinicasService.criar(req.body, auditoria.contexto(req)), { message: 'Clínica cadastrada.' });
  },

  async atualizar(req, res) {
    return ok(res, await clinicasService.atualizar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Clínica atualizada.' });
  },
};

module.exports = clinicasController;
