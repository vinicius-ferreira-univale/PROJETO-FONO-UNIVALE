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

  async abrirEnvio(req, res) {
    // Origem do site: o Google só libera o envio direto pelo navegador para ela (CORS da sessão de upload).
    const origem = req.get('origin') || `${req.protocol}://${req.get('host')}`;
    return ok(res, await midiasService.abrirEnvio(req.usuario, req.validado.params.id, req.body, origem, auditoria.contexto(req)));
  },

  async confirmarEnvio(req, res) {
    const r = await midiasService.confirmarEnvio(req.usuario, req.validado.params.id, req.body, auditoria.contexto(req));
    return ok(res, r, { message: r.simulada ? 'Envio registrado em modo simulado (o arquivo não foi para o Drive).' : 'Arquivo enviado para o Drive.' });
  },
};

module.exports = midiasController;
