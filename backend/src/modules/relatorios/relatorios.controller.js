const { ok } = require('../../shared/http');
const relatoriosService = require('./relatorios.service');

const relatoriosController = {
  async faltas(req, res) {
    return ok(res, await relatoriosService.faltas(req.usuario, req.validado.query));
  },

  async faltasDoPaciente(req, res) {
    return ok(res, await relatoriosService.faltasDoPaciente(req.usuario, req.validado.params.idPaciente, req.validado.query));
  },

  async extensionistas(req, res) {
    return ok(res, await relatoriosService.extensionistas(req.usuario, req.validado.query));
  },
};

module.exports = relatoriosController;
