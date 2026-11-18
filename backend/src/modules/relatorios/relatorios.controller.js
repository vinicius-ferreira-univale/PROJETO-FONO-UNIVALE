const { ok } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const relatoriosService = require('./relatorios.service');

const relatoriosController = {
  async faltas(req, res) {
    return ok(res, await relatoriosService.faltas(req.usuario, req.validado.query));
  },

  async faltasDoPaciente(req, res) {
    return ok(res, await relatoriosService.faltasDoPaciente(req.usuario, req.validado.params.idPaciente, req.validado.query, auditoria.contexto(req)));
  },

  async atendimentos(req, res) {
    return ok(res, await relatoriosService.atendimentos(req.usuario, req.validado.query));
  },

  async extensionistas(req, res) {
    return ok(res, await relatoriosService.extensionistas(req.usuario, req.validado.query));
  },
};

module.exports = relatoriosController;
