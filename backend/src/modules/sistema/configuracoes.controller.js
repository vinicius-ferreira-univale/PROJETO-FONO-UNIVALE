const { ok } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const configuracoesService = require('./configuracoes.service');

const configuracoesController = {
  async listar(req, res) {
    return ok(res, await configuracoesService.listar(req.usuario));
  },

  async testarDrive(req, res) {
    return ok(res, await configuracoesService.testarDrive(req.usuario), { message: 'Conexão com o Google Drive funcionando.' });
  },

  async publicas(req, res) {
    return ok(res, await configuracoesService.publicas());
  },

  async identidade(req, res) {
    return ok(res, await configuracoesService.identidade());
  },

  async alterar(req, res) {
    const { chave } = req.validado.params;
    return ok(res, await configuracoesService.alterar(req.usuario, chave, req.body.valor, auditoria.contexto(req)), { message: 'Configuração salva.' });
  },
};

module.exports = configuracoesController;
