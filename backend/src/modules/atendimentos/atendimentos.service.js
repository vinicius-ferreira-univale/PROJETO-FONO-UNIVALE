// Agenda e atendimentos (docs/modulos/m05-agenda-e-atendimentos.md).
// Etapa 6.2: agendar, remarcar, cancelar, clínicas. Etapa 6.3: equipe, realização e falta.
const { withTransaction } = require('../../config/db');
const { badRequest, conflict, notFound } = require('../../shared/errors');
const { filtroEscopoPaciente, exigirAcessoPaciente } = require('../../shared/escopo');
const { agora, periodo } = require('../../shared/utils/datas');
const auditoria = require('../auditoria/auditoria.service');
const pacientesRepository = require('../pacientes/pacientes.repository');
const clinicasRepository = require('../sistema/clinicas.repository');
const responsaveisPacientesRepository = require('../pacientes/responsaveisPacientes.repository');
const atendimentosRepository = require('./atendimentos.repository');
const atendimentosClinicasRepository = require('./atendimentosClinicas.repository');
const atendimentosParticipantesRepository = require('./atendimentosParticipantes.repository');

const MAX_DIAS_AGENDA = 62;
const LIMITE_FALTAS = 3; // RN24: limite interno de faltas não justificadas por semestre

/** Semestre (jan–jun / jul–dez) de uma data 'AAAA-MM-DD…', para a contagem de faltas até existir período letivo oficial. */
function semestreDe(dataIso) {
  const ano = dataIso.slice(0, 4);
  return Number(dataIso.slice(5, 7)) <= 6 ? periodo(`${ano}-01-01`, `${ano}-06-30`) : periodo(`${ano}-07-01`, `${ano}-12-31`);
}

/** Atendimento travado + escopo do paciente para a permissão usada (fora do escopo → 404). */
async function atendimentoParaEquipe(usuario, codigo, idAtendimento, situacoesPermitidas, cx) {
  const atendimento = await atendimentosRepository.situacaoParaAlterar(idAtendimento, cx);
  if (!atendimento) throw notFound('Atendimento não encontrado.');
  await exigirAcessoPaciente(usuario, codigo, atendimento.id_paciente, cx).catch((erro) => {
    if (erro.status === 404 || erro.status === 403) throw notFound('Atendimento não encontrado.');
    throw erro;
  });
  if (!situacoesPermitidas.includes(atendimento.situacao)) {
    throw conflict(`Este atendimento está como ${atendimento.situacao.toLowerCase()}: não dá para fazer isso agora.`);
  }
  return atendimento;
}

async function conferirClinicas(ids, conexao) {
  const unicos = [...new Set(ids)];
  if (!unicos.length) throw badRequest('Escolha pelo menos uma clínica.', [{ campo: 'clinicas', mensagem: 'Escolha pelo menos uma clínica.' }]);
  if ((await clinicasRepository.contarAtivas(unicos, conexao)) !== unicos.length) {
    throw badRequest('Alguma clínica escolhida não existe ou está inativa.', [{ campo: 'clinicas', mensagem: 'Clínica inválida.' }]);
  }
  return unicos;
}

/** Só atendimento AGENDADO pode ser remarcado, cancelado ou ter as clínicas trocadas. */
async function agendadoParaAlterar(idAtendimento, conexao) {
  const atendimento = await atendimentosRepository.situacaoParaAlterar(idAtendimento, conexao);
  if (!atendimento) throw notFound('Atendimento não encontrado.');
  if (atendimento.situacao !== 'AGENDADO') {
    throw conflict(`Este atendimento já está como ${atendimento.situacao.toLowerCase()} e não pode mais ser alterado por aqui.`);
  }
  return atendimento;
}

const atendimentosService = {
  async agenda(usuario, filtros) {
    const dias = (new Date(filtros.fim) - new Date(filtros.inicio)) / 86400000;
    if (dias < 0) throw badRequest('A data final não pode ser antes da inicial.');
    if (dias > MAX_DIAS_AGENDA) throw badRequest(`Escolha um período de até ${MAX_DIAS_AGENDA} dias.`);
    const { inicio, fim } = periodo(filtros.inicio, filtros.fim);
    return atendimentosRepository.listar({
      escopo: filtroEscopoPaciente(usuario, 'PACIENTE_VER', 'a.id_paciente'),
      inicio,
      fim,
      idClinica: filtros.id_clinica,
      idProfessor: filtros.id_professor,
      idAluno: filtros.id_aluno,
      idPaciente: filtros.id_paciente,
      situacao: filtros.situacao,
    });
  },

  /** Abrir o atendimento grava VIEW (a justificativa de falta/cancelamento pode ter dado de saúde — LGPD). */
  async obter(usuario, idAtendimento, ctx) {
    const atendimento = await atendimentosRepository.buscarPorId(idAtendimento);
    if (!atendimento) throw notFound('Atendimento não encontrado.');
    // Fora do escopo: responde como se não existisse (não revela o atendimento).
    await exigirAcessoPaciente(usuario, 'PACIENTE_VER', atendimento.id_paciente).catch((erro) => {
      if (erro.status === 404 || erro.status === 403) throw notFound('Atendimento não encontrado.');
      throw erro;
    });
    const [clinicas, equipe, responsaveis] = await Promise.all([
      atendimentosClinicasRepository.listar(idAtendimento),
      atendimentosParticipantesRepository.listar(idAtendimento),
      responsaveisPacientesRepository.listarDoPaciente(atendimento.id_paciente),
    ]);
    await auditoria.registrarAcesso(ctx, 'ATENDIMENTOS', idAtendimento);
    // Contatos para avisar pelo WhatsApp (13.12): só responsáveis ativos, só nome, parentesco e WhatsApp.
    const contatos = responsaveis
      .filter((r) => r.situacao === 'ATIVO')
      .map((r) => ({ nome_completo: r.nome_completo, grau_parentesco: r.grau_parentesco, whatsapp: r.whatsapp }));
    return { ...atendimento, lista_clinicas: clinicas, equipe, contatos };
  },

  async agendar({ id_paciente, data_hora_agendada, clinicas }, ctx) {
    return withTransaction(async (cx) => {
      if (!(await pacientesRepository.buscarPorId(id_paciente, cx))) throw notFound('Paciente não encontrado.');
      const ids = await conferirClinicas(clinicas, cx);
      const idAtendimento = await atendimentosRepository.inserir({ id_paciente, data_hora_agendada }, cx);
      await atendimentosClinicasRepository.substituir(idAtendimento, ids, cx);
      const criado = await atendimentosRepository.buscarPorId(idAtendimento, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'ATENDIMENTOS', idRegistro: idAtendimento, depois: { ...criado, clinicas: ids } }, cx);
      return criado;
    });
  },

  /** Remarcar: o atendimento atual vira REMARCADO e nasce outro AGENDADO, com as mesmas clínicas. */
  async remarcar(idAtendimento, { data_hora_agendada, justificativa }, ctx) {
    return withTransaction(async (cx) => {
      const atual = await agendadoParaAlterar(idAtendimento, cx);
      const clinicas = (await atendimentosClinicasRepository.listar(idAtendimento, cx)).map((c) => c.id_clinica);
      await atendimentosRepository.encerrarSemAtendimento(idAtendimento, {
        situacao: 'REMARCADO', justificativa, idPessoa: ctx.idPessoa, dataHora: agora(),
      }, cx);
      const idNovo = await atendimentosRepository.inserir({ id_paciente: atual.id_paciente, data_hora_agendada }, cx);
      await atendimentosClinicasRepository.substituir(idNovo, clinicas, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'ATENDIMENTOS', idRegistro: idAtendimento,
        antes: atual, depois: { situacao: 'REMARCADO', novo_atendimento: idNovo, data_hora_agendada },
      }, cx);
      return atendimentosRepository.buscarPorId(idNovo, cx);
    });
  },

  async cancelar(idAtendimento, { justificativa }, ctx) {
    return withTransaction(async (cx) => {
      const atual = await agendadoParaAlterar(idAtendimento, cx);
      await atendimentosRepository.encerrarSemAtendimento(idAtendimento, {
        situacao: 'CANCELADO', justificativa, idPessoa: ctx.idPessoa, dataHora: agora(),
      }, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'ATENDIMENTOS', idRegistro: idAtendimento, antes: atual, depois: { situacao: 'CANCELADO', justificativa },
      }, cx);
      return atendimentosRepository.buscarPorId(idAtendimento, cx);
    });
  },

  /** RF16: incluir participante (aluno EXECUTOU/ACOMPANHOU, professor SUPERVISIONOU/ACOMPANHOU). */
  async incluirParticipante(usuario, idAtendimento, dados, ctx) {
    return withTransaction(async (cx) => {
      await atendimentoParaEquipe(usuario, 'EQUIPE_GERENCIAR', idAtendimento, ['AGENDADO', 'REALIZADO'], cx);
      if (dados.id_aluno && dados.tipo_participacao === 'SUPERVISIONOU') {
        throw badRequest('Só professor pode ser o responsável (supervisionou).', [{ campo: 'tipo_participacao', mensagem: 'Aluno não supervisiona.' }]);
      }
      const id = await atendimentosParticipantesRepository.inserir({ ...dados, id_atendimento: idAtendimento }, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'ATENDIMENTOS_PARTICIPANTES', idRegistro: id, depois: dados }, cx);
      return atendimentosParticipantesRepository.listar(idAtendimento, cx);
    });
  },

  async alterarParticipante(usuario, idAtendimento, idParticipante, dados, ctx) {
    return withTransaction(async (cx) => {
      await atendimentoParaEquipe(usuario, 'EQUIPE_GERENCIAR', idAtendimento, ['AGENDADO', 'REALIZADO'], cx);
      const antes = await atendimentosParticipantesRepository.buscar(idAtendimento, idParticipante, cx);
      if (!antes) throw notFound('Participante não encontrado.');
      if (antes.id_aluno && dados.tipo_participacao === 'SUPERVISIONOU') throw badRequest('Só professor pode ser o responsável (supervisionou).');
      const novo = { tipo_participacao: dados.tipo_participacao ?? antes.tipo_participacao, observacao: dados.observacao !== undefined ? dados.observacao : antes.observacao };
      await atendimentosParticipantesRepository.atualizar(idParticipante, novo, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'ATENDIMENTOS_PARTICIPANTES', idRegistro: idParticipante, antes, depois: novo }, cx);
      return atendimentosParticipantesRepository.listar(idAtendimento, cx);
    });
  },

  /** Tirar da equipe (ex.: aluno adicionado por engano). O responsável de um REALIZADO não sai (RN19). */
  async removerParticipante(usuario, idAtendimento, idParticipante, ctx) {
    return withTransaction(async (cx) => {
      const atendimento = await atendimentoParaEquipe(usuario, 'EQUIPE_GERENCIAR', idAtendimento, ['AGENDADO', 'REALIZADO'], cx);
      const antes = await atendimentosParticipantesRepository.buscar(idAtendimento, idParticipante, cx);
      if (!antes) throw notFound('Participante não encontrado.');
      if (atendimento.situacao === 'REALIZADO' && antes.tipo_participacao === 'SUPERVISIONOU') {
        throw conflict('Atendimento realizado precisa do professor responsável: troque-o em vez de remover.');
      }
      if (antes.autor_evolucao) throw conflict('Esta pessoa está como autora da evolução: desmarque na evolução antes de remover.');
      await atendimentosParticipantesRepository.remover(idParticipante, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.DELETE, tabela: 'ATENDIMENTOS_PARTICIPANTES', idRegistro: idParticipante, antes }, cx);
      return atendimentosParticipantesRepository.listar(idAtendimento, cx);
    });
  },

  /** RF17/RN19: registrar a sessão como realizada; exige professor responsável na equipe. */
  async realizar(usuario, idAtendimento, { data_hora_atendimento: dataHoraAtendimento }, ctx) {
    return withTransaction(async (cx) => {
      const atual = await atendimentoParaEquipe(usuario, 'EQUIPE_GERENCIAR', idAtendimento, ['AGENDADO'], cx);
      if (!(await atendimentosParticipantesRepository.temSupervisor(idAtendimento, cx))) {
        throw badRequest('Inclua o professor responsável (supervisionou) na equipe antes de marcar como realizado.');
      }
      const quando = dataHoraAtendimento || agora();
      await atendimentosRepository.realizar(idAtendimento, { dataHoraAtendimento: quando, idPessoa: ctx.idPessoa, dataHora: agora() }, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'ATENDIMENTOS', idRegistro: idAtendimento, antes: atual, depois: { situacao: 'REALIZADO', data_hora_atendimento: quando },
      }, cx);
      return atendimentosRepository.buscarPorId(idAtendimento, cx);
    });
  },

  /** RF17/RN22/RN23: falta justificada ou não, com quem e quando. Desligar por faltas continua manual (RN12). */
  async registrarFalta(usuario, idAtendimento, { justificada, justificativa }, ctx) {
    return withTransaction(async (cx) => {
      const atual = await atendimentoParaEquipe(usuario, 'FALTA_REGISTRAR', idAtendimento, ['AGENDADO'], cx);
      await atendimentosRepository.registrarFalta(idAtendimento, { justificada, justificativa, idPessoa: ctx.idPessoa, dataHora: agora() }, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'ATENDIMENTOS', idRegistro: idAtendimento, antes: atual,
        depois: { situacao: 'FALTOU', falta_justificada: justificada, justificativa },
      }, cx);
      return atendimentosRepository.buscarPorId(idAtendimento, cx);
    });
  },

  /** RN24: faltas não justificadas do paciente no semestre da data informada (ou de hoje). */
  async faltasDoPaciente(usuario, idPaciente, dataReferencia) {
    await exigirAcessoPaciente(usuario, 'PACIENTE_VER', idPaciente);
    const semestre = semestreDe(dataReferencia || agora());
    return { nao_justificadas: await atendimentosRepository.contarFaltasNaoJustificadas(idPaciente, semestre), limite: LIMITE_FALTAS };
  },

  async trocarClinicas(idAtendimento, { clinicas }, ctx) {
    return withTransaction(async (cx) => {
      await agendadoParaAlterar(idAtendimento, cx);
      const antes = (await atendimentosClinicasRepository.listar(idAtendimento, cx)).map((c) => c.id_clinica);
      const ids = await conferirClinicas(clinicas, cx);
      await atendimentosClinicasRepository.substituir(idAtendimento, ids, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'ATENDIMENTOS_CLINICAS', idRegistro: idAtendimento, antes: { clinicas: antes }, depois: { clinicas: ids },
      }, cx);
      return atendimentosClinicasRepository.listar(idAtendimento, cx);
    });
  },
};

module.exports = atendimentosService;
