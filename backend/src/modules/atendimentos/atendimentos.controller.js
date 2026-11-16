const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const atendimentosService = require('./atendimentos.service');

const atendimentosController = {
  async agenda(req, res) {
    return ok(res, await atendimentosService.agenda(req.usuario, req.validado.query));
  },

  async obter(req, res) {
    return ok(res, await atendimentosService.obter(req.usuario, req.validado.params.id));
  },

  async agendar(req, res) {
    return created(res, await atendimentosService.agendar(req.body, auditoria.contexto(req)), { message: 'Atendimento agendado.' });
  },

  async remarcar(req, res) {
    const novo = await atendimentosService.remarcar(req.validado.params.id, req.body, auditoria.contexto(req));
    return ok(res, novo, { message: 'Atendimento remarcado.' });
  },

  async cancelar(req, res) {
    return ok(res, await atendimentosService.cancelar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Atendimento cancelado.' });
  },

  async trocarClinicas(req, res) {
    return ok(res, await atendimentosService.trocarClinicas(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Clínicas atualizadas.' });
  },

  async clinicasOpcoes(req, res) {
    return ok(res, await atendimentosService.clinicasOpcoes());
  },
};

module.exports = atendimentosController;
