// Modelos de texto: botões da tela da evolução (docs/modulos/m13-sistema.md). Não se apaga: inativa.
const { withTransaction } = require('../../config/db');
const { notFound } = require('../../shared/errors');
const { mergeDefined } = require('../../shared/utils/objetos');
const auditoria = require('../auditoria/auditoria.service');
const modelosTextoRepository = require('./modelosTexto.repository');

const modelosTextoService = {
  /** Ativos (para os botões) ou todos (para quem gerencia). */
  async listar(usuario, { todos }) {
    const podeGerenciar = Boolean(usuario.permissoes?.MODELO_TEXTO_GERENCIAR);
    return modelosTextoRepository.listar({ somenteAtivos: !(todos && podeGerenciar) });
  },

  async criar(dados, ctx) {
    return withTransaction(async (cx) => {
      const id = await modelosTextoRepository.inserir(dados, ctx.idPessoa, cx);
      const criado = await modelosTextoRepository.buscarPorId(id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'MODELOS_TEXTO', idRegistro: id, depois: criado }, cx);
      return criado;
    });
  },

  async atualizar(id, dados, ctx) {
    return withTransaction(async (cx) => {
      const antes = await modelosTextoRepository.buscarPorId(id, cx);
      if (!antes) throw notFound('Modelo de texto não encontrado.');
      await modelosTextoRepository.atualizar(id, mergeDefined(antes, dados), cx);
      const depois = await modelosTextoRepository.buscarPorId(id, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'MODELOS_TEXTO', idRegistro: id, antes, depois }, cx);
      return depois;
    });
  },
};

module.exports = modelosTextoService;
