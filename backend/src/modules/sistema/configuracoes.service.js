// Configurações do sistema (RF47). Toda alteração grava quem/quando e vai para a auditoria.
const { withTransaction } = require('../../config/db');
const { badRequest } = require('../../shared/errors');
const auditoria = require('../auditoria/auditoria.service');
const configuracoesRepository = require('./configuracoes.repository');
const { CATALOGO, CHAVES } = require('./configuracoes.catalogo');

const configuracoesService = {
  /** Todas as chaves conhecidas, com o valor atual (ou vazio, se ainda não configurada). */
  async listar() {
    const linhas = new Map((await configuracoesRepository.listar(CHAVES)).map((l) => [l.chave, l]));
    return CHAVES.map((chave) => {
      const { rotulo, descricao, grupo, tipo, opcoes: lista } = CATALOGO[chave];
      const linha = linhas.get(chave);
      return {
        chave, rotulo, descricao, grupo, tipo, opcoes: lista,
        valor: linha?.valor ?? null,
        alterado_por: linha?.alterado_por ?? null,
        data_hora_alteracao: linha?.data_hora_alteracao ?? null,
      };
    });
  },

  /** Só as chaves que qualquer usuário logado pode ler, como { chave: valor }. */
  async publicas() {
    const chaves = CHAVES.filter((c) => CATALOGO[c].publica);
    const linhas = await configuracoesRepository.listar(chaves);
    return Object.fromEntries(chaves.map((c) => [c, linhas.find((l) => l.chave === c)?.valor ?? null]));
  },

  /** Identidade (logos), suporte e créditos: lidos sem login (tela de entrada). Só chaves marcadas `aberta`. */
  async identidade() {
    const chaves = CHAVES.filter((c) => CATALOGO[c].aberta);
    const linhas = await configuracoesRepository.listar(chaves);
    return Object.fromEntries(chaves.map((c) => [c, linhas.find((l) => l.chave === c)?.valor ?? null]));
  },

  async alterar(chave, valorInformado, ctx) {
    const resultado = CATALOGO[chave].esquema.safeParse(valorInformado);
    if (!resultado.success) {
      throw badRequest('Confira o valor informado.', resultado.error.issues.map((i) => ({ campo: 'valor', mensagem: i.message })));
    }
    return withTransaction(async (cx) => {
      const antes = await configuracoesRepository.buscarPorChave(chave, cx);
      await configuracoesRepository.gravar({ chave, valor: resultado.data, descricao: CATALOGO[chave].descricao }, ctx.idPessoa, cx);
      const depois = await configuracoesRepository.buscarPorChave(chave, cx);
      await auditoria.registrar(ctx, {
        acao: antes ? auditoria.ACOES.UPDATE : auditoria.ACOES.INSERT,
        tabela: 'CONFIGURACOES', idRegistro: depois.id_configuracao, antes, depois,
      }, cx);
      return depois;
    });
  },
};

module.exports = configuracoesService;
