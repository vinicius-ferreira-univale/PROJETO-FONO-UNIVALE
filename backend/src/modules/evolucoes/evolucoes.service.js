// Evolução do atendimento (docs/modulos/m06-evolucao.md): uma por atendimento, obrigatória, com aprovação
// e histórico de versões. O fluxo de aprovação vem do núcleo de documentos (documentos.service).
const { withTransaction } = require('../../config/db');
const { notFound } = require('../../shared/errors');
const { exigirAcessoPaciente } = require('../../shared/escopo');
const documentos = require('../documentos/documentos.service');
const atendimentosRepository = require('../atendimentos/atendimentos.repository');
const atendimentosParticipantesRepository = require('../atendimentos/atendimentosParticipantes.repository');
const evolucoesRepository = require('./evolucoes.repository');

async function atendimentoComAcesso(usuario, idAtendimento, codigo, conexao) {
  const atendimento = await atendimentosRepository.buscarPorId(idAtendimento, conexao);
  if (!atendimento) throw notFound('Atendimento não encontrado.');
  await exigirAcessoPaciente(usuario, codigo, atendimento.id_paciente, conexao).catch((erro) => {
    if (erro.status === 404 || erro.status === 403) throw notFound('Atendimento não encontrado.');
    throw erro;
  });
  return atendimento;
}

const evolucoesService = {
  /** Evolução do atendimento (ou null) + versões anteriores + equipe (para marcar autores). Abrir grava VIEW. */
  async obter(usuario, idAtendimento, ctx) {
    await atendimentoComAcesso(usuario, idAtendimento, 'DOCUMENTO_LER');
    const evolucao = await evolucoesRepository.buscarPorAtendimento(idAtendimento);
    const equipe = await atendimentosParticipantesRepository.listar(idAtendimento);
    if (!evolucao) return { evolucao: null, versoes: [], equipe };
    await documentos.registrarLeitura(ctx, 'EVOLUCOES', evolucao.id_evolucao);
    return { evolucao, versoes: await evolucoesRepository.versoes(evolucao.id_evolucao), equipe };
  },

  /**
   * Cria ou altera a evolução. acao: SALVAR_RASCUNHO | ENVIAR | APROVAR (núcleo de documentos).
   * Texto alterado → versão anterior vai para o histórico, na mesma transação (RN33).
   */
  async salvar(usuario, idAtendimento, { texto, acao, autores }, ctx) {
    return withTransaction(async (cx) => {
      const atendimento = await atendimentoComAcesso(usuario, idAtendimento, 'DOCUMENTO_EDITAR', cx);
      const atual = await evolucoesRepository.travarPorAtendimento(idAtendimento, cx);
      const mudanca = documentos.transicao({ usuario, atual, acao });
      let idEvolucao;

      if (!atual) {
        idEvolucao = await evolucoesRepository.inserir({
          id_atendimento: idAtendimento, texto, situacao: mudanca.situacao,
          ...documentos.autoria(usuario, true),
          id_professor_aprovacao: mudanca.id_professor_aprovacao, data_hora_aprovacao: mudanca.data_hora_aprovacao,
        }, cx);
      } else {
        idEvolucao = atual.id_evolucao;
        const autoria = documentos.autoria(usuario, false);
        if (atual.texto !== texto) {
          await evolucoesRepository.guardarVersao({
            id_evolucao: idEvolucao, texto_anterior: atual.texto,
            id_pessoa_alteracao: usuario.id_pessoa, data_hora_alteracao: autoria.data_hora_ultima_alteracao,
          }, cx);
        }
        await evolucoesRepository.atualizar(idEvolucao, {
          texto, situacao: mudanca.situacao, ...autoria,
          id_professor_aprovacao: mudanca.id_professor_aprovacao, data_hora_aprovacao: mudanca.data_hora_aprovacao,
        }, cx);
      }

      if (Array.isArray(autores)) await atendimentosParticipantesRepository.marcarAutores(idAtendimento, autores, cx);

      const depois = await evolucoesRepository.buscarPorAtendimento(idAtendimento, cx);
      await documentos.registrar({
        ctx, tabela: 'EVOLUCOES', id: idEvolucao, antes: atual, depois, evento: mudanca.evento, paciente: atendimento.paciente,
      }, cx);
      return depois;
    });
  },
};

module.exports = evolucoesService;
