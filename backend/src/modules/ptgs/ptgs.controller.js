const { ok } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const ptgsService = require('./ptgs.service');

const MENSAGENS = {
  RASCUNHO: 'Rascunho do PTG salvo.',
  AGUARDANDO_APROVACAO: 'PTG enviado para aprovação.',
  APROVADO: 'PTG aprovado.',
};

const ptgsController = {
  async obter(req, res) {
    return ok(res, await ptgsService.obter(req.usuario, req.validado.params.id, auditoria.contexto(req)));
  },

  async salvar(req, res) {
    const ptg = await ptgsService.salvar(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req));
    return ok(res, ptg, { message: MENSAGENS[ptg.situacao] });
  },
};

module.exports = ptgsController;
