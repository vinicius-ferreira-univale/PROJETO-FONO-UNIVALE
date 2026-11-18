const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const atendimentosService = require('./atendimentos.service');

const atendimentosController = {
  async agenda(req, res) {
    return ok(res, await atendimentosService.agenda(req.usuario, req.validado.query));
  },

  async obter(req, res) {
    return ok(res, await atendimentosService.obter(req.usuario, req.validado.params.id, auditoria.contexto(req)));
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

  async incluirParticipante(req, res) {
    return created(res, await atendimentosService.incluirParticipante(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Participante incluído.' });
  },

  async alterarParticipante(req, res) {
    const { id, idParticipante } = req.validado.params;
    return ok(res, await atendimentosService.alterarParticipante(req.usuario, id, idParticipante, req.body, auditoria.contexto(req)), { message: 'Participação atualizada.' });
  },

  async removerParticipante(req, res) {
    const { id, idParticipante } = req.validado.params;
    return ok(res, await atendimentosService.removerParticipante(req.usuario, id, idParticipante, auditoria.contexto(req)), { message: 'Participante removido da equipe.' });
  },

  async realizar(req, res) {
    return ok(res, await atendimentosService.realizar(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Atendimento registrado como realizado.' });
  },

  async registrarFalta(req, res) {
    return ok(res, await atendimentosService.registrarFalta(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Falta registrada.' });
  },

  async faltasDoPaciente(req, res) {
    return ok(res, await atendimentosService.faltasDoPaciente(req.usuario, req.validado.query.id_paciente, req.validado.query.data));
  },

  async trocarClinicas(req, res) {
    return ok(res, await atendimentosService.trocarClinicas(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Clínicas atualizadas.' });
  },
};

module.exports = atendimentosController;
