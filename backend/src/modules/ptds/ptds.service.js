// PTD — Planejamento Terapêutico Diário (docs/modulos/m07-ptd.md): um por atendimento, duas aprovações.
//   planejamento (resultado vazio) → APROVADO · resultado preenchido depois → CONCLUIDO.
// Nunca bloqueia o atendimento (RN37): o PTD pendente só aparece no painel.
const { withTransaction } = require('../../config/db');
const { badRequest, notFound } = require('../../shared/errors');
const { exigirAcessoPaciente } = require('../../shared/escopo');
const { escolher, mergeDefined } = require('../../shared/utils/objetos');
const documentos = require('../documentos/documentos.service');
const notificacoes = require('../notificacoes/notificacoes.service');
const atendimentosRepository = require('../atendimentos/atendimentos.repository');
const atendimentosParticipantesRepository = require('../atendimentos/atendimentosParticipantes.repository');
const ptdsRepository = require('./ptds.repository');

async function atendimentoComAcesso(usuario, idAtendimento, codigo, conexao) {
  const atendimento = await atendimentosRepository.buscarPorId(idAtendimento, conexao);
  if (!atendimento) throw notFound('Atendimento não encontrado.');
  await exigirAcessoPaciente(usuario, codigo, atendimento.id_paciente, conexao).catch((erro) => {
    if (erro.status === 404 || erro.status === 403) throw notFound('Atendimento não encontrado.');
    throw erro;
  });
  return atendimento;
}

/** O planejamento já foi aprovado alguma vez? (então o resultado pode ser preenchido) */
function planejamentoAprovado(atual) {
  if (!atual) return false;
  if (['APROVADO', 'CONCLUIDO'].includes(atual.situacao)) return true;
  return atual.situacao === 'AGUARDANDO_APROVACAO' && Boolean(atual.resultado);
}

const ptdsService = {
  /** PTD (ou null) + dados do cabeçalho: equipe (estagiários/supervisor) e data da avaliação do PTG. */
  async obter(usuario, idAtendimento, ctx) {
    const atendimento = await atendimentoComAcesso(usuario, idAtendimento, 'DOCUMENTO_LER');
    const [ptd, equipe, dataAvaliacao] = await Promise.all([
      ptdsRepository.buscarPorAtendimento(idAtendimento),
      atendimentosParticipantesRepository.listar(idAtendimento),
      ptdsRepository.dataAvaliacaoPtg(atendimento.id_paciente),
    ]);
    if (ptd) await documentos.registrarLeitura(ctx, 'PTDS', ptd.id_ptd);
    return { ptd, equipe, data_avaliacao_ptg: dataAvaliacao, resultado_liberado: planejamentoAprovado(ptd) };
  },

  async salvar(usuario, idAtendimento, dados, ctx) {
    return withTransaction(async (cx) => {
      const atendimento = await atendimentoComAcesso(usuario, idAtendimento, 'DOCUMENTO_EDITAR', cx);
      const atual = await ptdsRepository.travarPorAtendimento(idAtendimento, cx);
      // Campo não enviado mantém o que já estava escrito (envio parcial não apaga).
      const conteudo = mergeDefined(atual ? escolher(atual, ptdsRepository.CAMPOS) : {}, escolher(dados, ptdsRepository.CAMPOS));
      const resultado = conteudo.resultado?.trim() ? conteudo.resultado : null;
      conteudo.resultado = resultado;

      if (resultado && !planejamentoAprovado(atual)) {
        throw badRequest('O resultado só pode ser preenchido depois que o planejamento for aprovado.', [
          { campo: 'resultado', mensagem: 'Aguarde a aprovação do planejamento.' },
        ]);
      }

      const mudanca = documentos.transicao({ usuario, atual, acao: dados.acao, fases: { resultadoPreenchido: Boolean(resultado) } });
      const controle = {
        situacao: mudanca.situacao, id_professor_aprovacao: mudanca.id_professor_aprovacao, data_hora_aprovacao: mudanca.data_hora_aprovacao,
      };
      let idPtd;
      if (!atual) {
        idPtd = await ptdsRepository.inserir({ id_atendimento: idAtendimento, ...conteudo, ...controle, ...documentos.autoria(usuario, true) }, cx);
        await notificacoes.notificar(ctx, {
          evento: notificacoes.EVENTOS.PTD_CRIADO, mensagem: `Novo PTD de ${atendimento.paciente}.`, tabela: 'PTDS', idRegistro: idPtd,
        }, cx);
      } else {
        idPtd = atual.id_ptd;
        await ptdsRepository.atualizar(idPtd, { ...conteudo, ...controle, ...documentos.autoria(usuario, false) }, cx);
      }

      const depois = await ptdsRepository.buscarPorAtendimento(idAtendimento, cx);
      await documentos.registrar({
        ctx, tabela: 'PTDS', id: idPtd, antes: atual, depois, evento: mudanca.evento, paciente: atendimento.paciente,
      }, cx);
      return depois;
    });
  },
};

module.exports = ptdsService;
