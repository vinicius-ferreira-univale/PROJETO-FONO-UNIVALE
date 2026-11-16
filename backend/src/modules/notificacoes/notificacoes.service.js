// Quadro de avisos (docs/modulos/m11-notificacoes.md). Os módulos chamam notificar(...) nos eventos relevantes.
// Leitura, quadro e aviso manual entram nas etapas 8.5–8.7.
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
};

module.exports = notificacoesService;
