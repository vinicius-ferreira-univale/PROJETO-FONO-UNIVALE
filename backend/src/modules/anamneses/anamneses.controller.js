const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const anamnesesService = require('./anamneses.service');

const MENSAGENS = {
  RASCUNHO: 'Rascunho da anamnese salvo.',
  AGUARDANDO_APROVACAO: 'Anamnese enviada para aprovação.',
  APROVADO: 'Anamnese aprovada.',
};

const anamnesesController = {
  async listar(req, res) {
    return ok(res, await anamnesesService.listar(req.usuario, req.validado.params.id, auditoria.contexto(req)));
  },

  async obter(req, res) {
    return ok(res, await anamnesesService.obter(req.usuario, req.validado.params.id, auditoria.contexto(req)));
  },

  async criar(req, res) {
    const anamnese = await anamnesesService.criar(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req));
    return created(res, anamnese, { message: MENSAGENS[anamnese.situacao] });
  },

  async inativar(req, res) {
    const anamnese = await anamnesesService.inativar(req.usuario, req.validado.params.id, req.validado.body, auditoria.contexto(req));
    return ok(res, anamnese, { message: 'Anamnese inativada. Ela continua no histórico do paciente.' });
  },

  async atualizar(req, res) {
    const anamnese = await anamnesesService.atualizar(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req));
    return ok(res, anamnese, { message: MENSAGENS[anamnese.situacao] });
  },
};

module.exports = anamnesesController;
