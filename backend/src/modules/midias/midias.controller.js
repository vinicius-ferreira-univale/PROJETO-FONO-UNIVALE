const { ok } = require('../../shared/http');
const auditoria = require('../auditoria/auditoria.service');
const midiasService = require('./midias.service');

const midiasController = {
  async obterPasta(req, res) {
    return ok(res, await midiasService.obterPasta(req.usuario, req.validado.params.id));
  },

  async garantirPasta(req, res) {
    const r = await midiasService.garantirPasta(req.usuario, req.validado.params.id, auditoria.contexto(req));
    const message = !r.criada ? undefined : (r.pasta.simulada ? 'Pasta criada em modo simulado (o Drive real está desligado).' : 'Pasta criada no Drive.');
    return ok(res, r, { message });
  },
};

module.exports = midiasController;
