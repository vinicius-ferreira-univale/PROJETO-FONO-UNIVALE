const { ok, created } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const equipeService = require('./equipe.service');

const equipeController = {
  async listar(req, res) {
    const { itens, meta } = await equipeService.listar(req.validado.query);
    return ok(res, itens, { meta });
  },

  async obter(req, res) {
    const { tipo, id } = req.validado.params;
    return ok(res, await equipeService.obter(tipo, id));
  },

  async criar(req, res) {
    return created(res, await equipeService.criar(req.usuario, req.body, auditoria.contexto(req)), { message: 'Cadastro criado.' });
  },

  async atualizar(req, res) {
    const { tipo, id } = req.validado.params;
    return ok(res, await equipeService.atualizar(req.usuario, tipo, id, req.body, auditoria.contexto(req)), { message: 'Cadastro atualizado.' });
  },

  async mudarSituacao(req, res) {
    const { tipo, id } = req.validado.params;
    return ok(res, await equipeService.mudarSituacao(req.usuario, tipo, id, req.body.situacao, auditoria.contexto(req)), { message: 'Acesso atualizado.' });
  },

  async redefinirSenha(req, res) {
    const { tipo, id } = req.validado.params;
    return ok(res, await equipeService.redefinirSenha(tipo, id, req.body.senha, auditoria.contexto(req)), { message: 'Senha redefinida.' });
  },
};

module.exports = equipeController;
