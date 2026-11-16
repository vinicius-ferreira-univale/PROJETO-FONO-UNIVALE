const { ok } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const ptdsService = require('./ptds.service');

const MENSAGENS = {
  RASCUNHO: 'Rascunho do PTD salvo.',
  AGUARDANDO_APROVACAO: 'PTD enviado para aprovação.',
  APROVADO: 'Planejamento aprovado.',
  CONCLUIDO: 'PTD concluído.',
};

const ptdsController = {
  async obter(req, res) {
    return ok(res, await ptdsService.obter(req.usuario, req.validado.params.id, auditoria.contexto(req)));
  },

  async salvar(req, res) {
    const ptd = await ptdsService.salvar(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req));
    return ok(res, ptd, { message: MENSAGENS[ptd.situacao] });
  },
};

module.exports = ptdsController;
