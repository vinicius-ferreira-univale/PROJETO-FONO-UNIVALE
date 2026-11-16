const env = require('../../config/env');
const { ok } = require('../../shared/http');
const { unauthorized } = require('../../shared/errors');
const { lerCookies } = require('../../shared/cookies');
const { criarLimite } = require('../../shared/limiteTentativas');
const auditoria = require('../auditoria/auditoria.service');
const authService = require('./auth.service');

const COOKIE = 'app_fono_renovacao';
const limiteLogin = criarLimite({ maximo: 5, janelaMs: 15 * 60 * 1000 });

function opcoesCookie() {
  return {
    httpOnly: true, // o JavaScript da página não lê
    secure: env.producao, // só HTTPS em produção
    sameSite: 'strict',
    path: '/api/auth', // só vai para as rotas de sessão
    maxAge: env.auth.diasRenovacao * 24 * 60 * 60 * 1000,
  };
}

function responderSessao(res, { usuario, tokenAcesso, tokenRenovacao }) {
  res.cookie(COOKIE, tokenRenovacao, opcoesCookie());
  return ok(res, { token: tokenAcesso, usuario });
}

const authController = {
  async entrar(req, res) {
    const chave = `${req.ip}|${req.body.email}`;
    limiteLogin.conferir(chave);
    try {
      const sessao = await authService.entrar(req.body, auditoria.contexto(req));
      limiteLogin.limpar(chave);
      return responderSessao(res, sessao);
    } catch (erro) {
      if (erro.status === 401) limiteLogin.registrarFalha(chave);
      throw erro;
    }
  },

  async renovar(req, res) {
    const token = lerCookies(req)[COOKIE];
    if (!token) throw unauthorized('Sua sessão terminou. Entre de novo.');
    return responderSessao(res, await authService.renovar(token));
  },

  async sair(req, res) {
    const { maxAge, ...opcoes } = opcoesCookie();
    res.clearCookie(COOKIE, opcoes);
    return ok(res, null, { message: 'Sessão encerrada.' });
  },

  async trocarSenha(req, res) {
    const chave = `senha|${req.usuario.id_pessoa}`;
    limiteLogin.conferir(chave);
    try {
      await authService.trocarSenha(req.usuario, req.body, auditoria.contexto(req));
      limiteLogin.limpar(chave);
    } catch (erro) {
      if (erro.code === 'SENHA_ATUAL_INCORRETA') limiteLogin.registrarFalha(chave);
      throw erro;
    }
    return ok(res, null, { message: 'Senha alterada.' });
  },

  async eu(req, res) {
    return ok(res, req.usuario);
  },
};

module.exports = authController;
