const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const pacientesService = require('./pacientes.service');

const pacientesController = {
  async listar(req, res) {
    const { itens, meta } = await pacientesService.listar(req.usuario, req.validado.query);
    return ok(res, itens, { meta });
  },

  async obter(req, res) {
    return ok(res, await pacientesService.obter(req.usuario, req.validado.params.id, auditoria.contexto(req)));
  },

  async criar(req, res) {
    return created(res, await pacientesService.criar(req.body, auditoria.contexto(req)), { message: 'Paciente cadastrado.' });
  },

  async atualizar(req, res) {
    return ok(res, await pacientesService.atualizar(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Paciente atualizado.' });
  },

  async mudarSituacao(req, res) {
    return ok(res, await pacientesService.mudarSituacao(req.validado.params.id, req.body, auditoria.contexto(req)), { message: 'Situação do paciente atualizada.' });
  },

  async trocarAlunoResponsavel(req, res) {
    const historico = await pacientesService.trocarAlunoResponsavel(req.validado.params.id, req.body, auditoria.contexto(req));
    return ok(res, historico, { message: 'Aluno responsável atualizado.' });
  },

  async vincularResponsavel(req, res) {
    pacientesService.validarVinculo(req.body);
    const lista = await pacientesService.vincularResponsavel(req.validado.params.id, req.body, auditoria.contexto(req));
    return created(res, lista, { message: 'Responsável ligado ao paciente.' });
  },

  async atualizarVinculo(req, res) {
    const { id, idVinculo } = req.validado.params;
    return ok(res, await pacientesService.atualizarVinculo(id, idVinculo, req.body, auditoria.contexto(req)), { message: 'Vínculo atualizado.' });
  },

  async desvincular(req, res) {
    const { id, idVinculo } = req.validado.params;
    return ok(res, await pacientesService.desvincular(id, idVinculo, auditoria.contexto(req)), { message: 'Responsável desligado do paciente.' });
  },
};

module.exports = pacientesController;
