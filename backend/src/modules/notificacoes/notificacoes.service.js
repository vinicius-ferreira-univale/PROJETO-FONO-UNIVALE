// Quadro de avisos (docs/modulos/m11-notificacoes.md). Os módulos chamam notificar(...) nos eventos relevantes.
// A lista final de eventos depende da P9. Aviso manual (8.7): permissão AVISO_PUBLICAR (migração 001).
const { notFound } = require('../../shared/errors');
const { withTransaction } = require('../../config/db');
const { limites, meta } = require('../../shared/paginacao');
const auditoria = require('../auditoria/auditoria.service');
const notificacoesRepository = require('./notificacoes.repository');

const EVENTOS = Object.freeze({
  PTD_CRIADO: 'PTD_CRIADO',
  DOCUMENTO_AGUARDANDO_APROVACAO: 'DOCUMENTO_AGUARDANDO_APROVACAO',
  DOCUMENTO_APROVADO: 'DOCUMENTO_APROVADO',
  PACIENTE_ATRIBUIDO: 'PACIENTE_ATRIBUIDO',
  ATENDIMENTO_AGENDADO: 'ATENDIMENTO_AGENDADO',
  ATENDIMENTO_CANCELADO: 'ATENDIMENTO_CANCELADO',
  AVISO_MANUAL: 'AVISO_MANUAL',
});

/** Quem lê: a pessoa e os perfis da sessão (professor coordenador traz também COORDENADOR). */
const leitor = (usuario) => ({ idPessoa: usuario.id_pessoa, perfis: usuario.perfis?.length ? usuario.perfis : [usuario.perfil] });

const notificacoesService = {
  EVENTOS,

  /**
   * Grava um aviso. Use dentro da transação da ação (passe a conexão): sem a ação, sem aviso.
   * @param {{ idPessoa: number }} ctx  auditoria.contexto(req)
   * @param {{ evento: string, mensagem: string, tabela?: string, idRegistro?: number, perfil?: string }} aviso
   */
  async notificar(ctx, { evento, mensagem, tabela, idRegistro, perfil = null }, conexao) {
    if (!EVENTOS[evento]) throw new Error(`Evento de notificação desconhecido: ${evento}`);
    return notificacoesRepository.inserir({
      tipo_evento: evento, mensagem, tabela_ref: tabela, id_ref: idRegistro, perfilDestino: perfil, id_pessoa_autor: ctx.idPessoa,
    }, conexao);
  },

  /** C8 paginado. `nova` volta como booleano. */
  async listar(usuario, filtros) {
    const { total, itens } = await notificacoesRepository.listar({
      ...leitor(usuario), somenteNovas: filtros.novas, ...limites(filtros),
    });
    return { itens: itens.map((n) => ({ ...n, nova: Boolean(n.nova) })), meta: meta(filtros, total) };
  },

  async contarNovas(usuario) {
    return { novas: await notificacoesRepository.contarNovas(leitor(usuario)) };
  },

  async marcarLida(usuario, idNotificacao) {
    const quem = leitor(usuario);
    if (!(await notificacoesRepository.visivel({ idNotificacao, perfis: quem.perfis }))) throw notFound('Aviso não encontrado.');
    await notificacoesRepository.marcarLida({ idNotificacao, idPessoa: quem.idPessoa });
    return { id_notificacao: idNotificacao, nova: false };
  },

  /** RF43: aviso escrito por professor/coordenação, para todos (perfil null) ou para um perfil. Fica como lido para quem escreveu. */
  async publicarAviso({ mensagem, perfil }, ctx) {
    return withTransaction(async (cx) => {
      const id = await notificacoesService.notificar(ctx, { evento: EVENTOS.AVISO_MANUAL, mensagem, perfil }, cx);
      await notificacoesRepository.marcarLida({ idNotificacao: id, idPessoa: ctx.idPessoa }, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.INSERT, tabela: 'NOTIFICACOES', idRegistro: id, depois: { mensagem, perfil_destino: perfil },
      }, cx);
      return { id_notificacao: id };
    });
  },

  async marcarTodasLidas(usuario) {
    return { marcadas: await notificacoesRepository.marcarTodasLidas(leitor(usuario)) };
  },
};

module.exports = notificacoesService;
