const { ok } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const evolucoesService = require('./evolucoes.service');

const MENSAGENS = {
  SALVAR_RASCUNHO: 'Rascunho salvo.',
  ENVIAR: 'Evolução salva.',
  APROVAR: 'Evolução aprovada.',
};

const evolucoesController = {
  async folha(req, res) {
    return ok(res, await evolucoesService.folha(req.usuario, req.validado.params.id, auditoria.contexto(req)));
  },

  async obter(req, res) {
    return ok(res, await evolucoesService.obter(req.usuario, req.validado.params.id, auditoria.contexto(req)));
  },

  async salvar(req, res) {
    const evolucao = await evolucoesService.salvar(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req));
    const mensagem = req.body.acao === 'ENVIAR' && evolucao.situacao === 'AGUARDANDO_APROVACAO'
      ? 'Evolução enviada para aprovação.'
      : MENSAGENS[req.body.acao];
    return ok(res, evolucao, { message: mensagem });
  },
};

module.exports = evolucoesController;
