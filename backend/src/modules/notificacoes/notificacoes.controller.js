const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const notificacoesService = require('./notificacoes.service');

const notificacoesController = {
  async listar(req, res) {
    const { itens, meta } = await notificacoesService.listar(req.usuario, req.validado.query);
    return ok(res, itens, { meta });
  },

  async contarNovas(req, res) {
    return ok(res, await notificacoesService.contarNovas(req.usuario));
  },

  async marcarLida(req, res) {
    return ok(res, await notificacoesService.marcarLida(req.usuario, req.validado.params.id));
  },

  async publicarAviso(req, res) {
    return created(res, await notificacoesService.publicarAviso(req.body, auditoria.contexto(req)), { message: 'Aviso publicado.' });
  },

  async marcarTodasLidas(req, res) {
    return ok(res, await notificacoesService.marcarTodasLidas(req.usuario), { message: 'Avisos marcados como lidos.' });
  },
};

module.exports = notificacoesController;
