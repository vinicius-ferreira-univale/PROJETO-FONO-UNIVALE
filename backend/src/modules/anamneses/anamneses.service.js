// Anamneses (docs/modulos/m09-anamneses.md): 4 formulários fixos, várias por paciente, resposta em JSON validada
// contra o esquema da versão em que foi preenchida. Fluxo de aprovação comum (documentos.service).
const { withTransaction } = require('../../config/db');
const { badRequest, conflict, forbidden, notFound } = require('../../shared/errors');
const { agora } = require('../../shared/utils/datas');
const { exigirAcessoPaciente } = require('../../shared/escopo');
const documentos = require('../documentos/documentos.service');
const pacientesRepository = require('../pacientes/pacientes.repository');
const anamnesesRepository = require('./anamneses.repository');
const esquemas = require('./esquemas');

function validar(esquema, resposta, acao) {
  const erros = esquemas.validarResposta(esquema, resposta, { exigirObrigatorios: acao !== 'SALVAR_RASCUNHO' });
  if (erros.length) throw badRequest('Confira as respostas do formulário.', erros);
  return esquemas.colunasDaResposta(esquema, resposta);
}

async function comAcesso(usuario, idPaciente, codigo, conexao) {
  await exigirAcessoPaciente(usuario, codigo, idPaciente, conexao);
  const paciente = await pacientesRepository.buscarPorId(idPaciente, conexao);
  if (!paciente) throw notFound('Paciente não encontrado.');
  return paciente;
}

const anamnesesService = {
  /** A lista mostra a queixa principal: cada anamnese listada grava VIEW (LGPD), como a folha de evolução. */
  async listar(usuario, idPaciente, ctx) {
    await comAcesso(usuario, idPaciente, 'DOCUMENTO_LER');
    const anamneses = await anamnesesRepository.listarDoPaciente(idPaciente);
    for (const a of anamneses) await documentos.registrarLeitura(ctx, 'ANAMNESES', a.id_anamnese);
    return anamneses;
  },

  async obter(usuario, idAnamnese, ctx) {
    const anamnese = await anamnesesRepository.buscarPorId(idAnamnese);
    if (!anamnese) throw notFound('Anamnese não encontrada.');
    await exigirAcessoPaciente(usuario, 'DOCUMENTO_LER', anamnese.id_paciente).catch((erro) => {
      if (erro.status === 404 || erro.status === 403) throw notFound('Anamnese não encontrada.');
      throw erro;
    });
    await documentos.registrarLeitura(ctx, 'ANAMNESES', idAnamnese);
    return anamnese;
  },

  /** Nova anamnese (reavaliação é outra anamnese): usa a versão atual do formulário. */
  async criar(usuario, idPaciente, { tipo_formulario, data_avaliacao, id_atendimento, resposta, acao }, ctx) {
    const versao = esquemas.versaoAtual(tipo_formulario);
    const esquema = versao && esquemas.obterEsquema(tipo_formulario, versao);
    if (!esquema) throw badRequest('Este formulário ainda não está disponível no sistema.');
    const colunas = validar(esquema, resposta, acao);

    return withTransaction(async (cx) => {
      const paciente = await comAcesso(usuario, idPaciente, 'DOCUMENTO_EDITAR', cx);
      if (id_atendimento && !(await anamnesesRepository.atendimentoDoPaciente(id_atendimento, idPaciente, cx))) {
        throw badRequest('O atendimento escolhido não é deste paciente.', [{ campo: 'id_atendimento', mensagem: 'Atendimento de outro paciente.' }]);
      }
      const mudanca = documentos.transicao({ usuario, atual: null, acao });
      const id = await anamnesesRepository.inserir({
        id_paciente: idPaciente, id_atendimento, tipo_formulario, versao_formulario: versao, data_avaliacao, resposta, ...colunas,
        situacao: mudanca.situacao, id_professor_aprovacao: mudanca.id_professor_aprovacao, data_hora_aprovacao: mudanca.data_hora_aprovacao,
        ...documentos.autoria(usuario, true),
      }, cx);
      const depois = await anamnesesRepository.buscarPorId(id, cx);
      await documentos.registrar({ ctx, tabela: 'ANAMNESES', id, depois, evento: mudanca.evento, paciente: paciente.nome_completo }, cx);
      return depois;
    });
  },

  /** Alteração: valida com a MESMA versão em que foi criada (regra 2 de versão). */
  async atualizar(usuario, idAnamnese, { data_avaliacao, resposta, acao }, ctx) {
    return withTransaction(async (cx) => {
      const atual = await anamnesesRepository.travar(idAnamnese, cx);
      if (!atual) throw notFound('Anamnese não encontrada.');
      const paciente = await comAcesso(usuario, atual.id_paciente, 'DOCUMENTO_EDITAR', cx).catch((erro) => {
        if (erro.status === 404 || erro.status === 403) throw notFound('Anamnese não encontrada.');
        throw erro;
      });
      if (atual.situacao === 'INATIVO') throw conflict('Esta anamnese está inativada e não pode mais ser alterada.');
      const esquema = esquemas.obterEsquema(atual.tipo_formulario, atual.versao_formulario);
      if (!esquema) throw badRequest(`Versão ${atual.versao_formulario} do formulário não encontrada no sistema.`);
      const respostaFinal = resposta ?? atual.resposta;
      const colunas = validar(esquema, respostaFinal, acao);
      const mudanca = documentos.transicao({ usuario, atual, acao });
      await anamnesesRepository.atualizar(idAnamnese, {
        data_avaliacao: data_avaliacao ?? atual.data_avaliacao, resposta: respostaFinal,
        queixa_principal: colunas.queixa_principal ?? null, encaminhado_por: colunas.encaminhado_por ?? null,
        situacao: mudanca.situacao, id_professor_aprovacao: mudanca.id_professor_aprovacao, data_hora_aprovacao: mudanca.data_hora_aprovacao,
        ...documentos.autoria(usuario, false),
      }, cx);
      const depois = await anamnesesRepository.buscarPorId(idAnamnese, cx);
      await documentos.registrar({
        ctx, tabela: 'ANAMNESES', id: idAnamnese, antes: atual, depois, evento: mudanca.evento, paciente: paciente.nome_completo,
      }, cx);
      return depois;
    });
  },

  /**
   * Inativar (12.15): anamnese salva nunca é apagada (rastreabilidade). Aprovada só o professor inativa;
   * rascunho ou aguardando aprovação, quem pode editar. Motivo obrigatório; auditoria com antes/depois.
   */
  async inativar(usuario, idAnamnese, { motivo }, ctx) {
    return withTransaction(async (cx) => {
      const atual = await anamnesesRepository.travar(idAnamnese, cx);
      if (!atual) throw notFound('Anamnese não encontrada.');
      await comAcesso(usuario, atual.id_paciente, 'DOCUMENTO_EDITAR', cx).catch((erro) => {
        if (erro.status === 404 || erro.status === 403) throw notFound('Anamnese não encontrada.');
        throw erro;
      });
      if (atual.situacao === 'INATIVO') throw conflict('Esta anamnese já está inativada.');
      const ehProfessor = usuario.perfil === 'PROFESSOR' && Boolean(usuario.permissoes?.DOCUMENTO_APROVAR);
      if (atual.situacao === 'APROVADO' && !ehProfessor) throw forbidden('Anamnese aprovada só pode ser inativada por professor.');
      await anamnesesRepository.inativar(idAnamnese, {
        motivo_inativacao: motivo, id_pessoa_inativacao: usuario.id_pessoa, data_hora_inativacao: agora(),
      }, cx);
      const depois = await anamnesesRepository.buscarPorId(idAnamnese, cx);
      await documentos.registrar({ ctx, tabela: 'ANAMNESES', id: idAnamnese, antes: atual, depois, evento: null }, cx);
      return depois;
    });
  },
};

module.exports = anamnesesService;
