const { ok } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const perfisPermissoesService = require('./perfisPermissoes.service');

const perfisPermissoesController = {
  async grade(req, res) {
    return ok(res, await perfisPermissoesService.grade());
  },

  async definir(req, res) {
    const { idPerfil, idPermissao } = req.validado.params;
    const { escopo } = req.validado.body;
    const data = await perfisPermissoesService.definir(idPerfil, idPermissao, escopo, auditoria.contexto(req));
    return ok(res, data, { message: escopo ? 'Permissão concedida.' : 'Permissão retirada.' });
  },
};

module.exports = perfisPermissoesController;
