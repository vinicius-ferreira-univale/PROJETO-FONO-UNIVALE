const { ok } = require('../../shared/http');
const painelService = require('./painel.service');

const painelController = {
  async indicadores(req, res) {
    return ok(res, await painelService.indicadores(req.usuario));
  },

  async pendencias(req, res) {
    return ok(res, await painelService.pendencias(req.usuario));
  },
};

module.exports = painelController;
