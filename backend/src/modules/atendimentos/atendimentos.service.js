// Agenda e atendimentos (docs/modulos/m05-agenda-e-atendimentos.md).
// Etapa 6.2: agendar, remarcar, cancelar, clínicas. Equipe, realização e falta: etapa 6.3.
const { withTransaction } = require('../../config/db');
const { badRequest, conflict, notFound } = require('../../shared/errors');
const { filtroEscopoPaciente, exigirAcessoPaciente } = require('../../shared/escopo');
const { agora, periodo } = require('../../shared/utils/datas');
const auditoria = require('../auditoria/auditoria.service');
const pacientesRepository = require('../pacientes/pacientes.repository');
const clinicasRepository = require('../sistema/clinicas.repository');
const atendimentosRepository = require('./atendimentos.repository');
const atendimentosClinicasRepository = require('./atendimentosClinicas.repository');
const atendimentosParticipantesRepository = require('./atendimentosParticipantes.repository');

const MAX_DIAS_AGENDA = 62;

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

  async obter(usuario, idAtendimento) {
    const atendimento = await atendimentosRepository.buscarPorId(idAtendimento);
    if (!atendimento) throw notFound('Atendimento não encontrado.');
    // Fora do escopo: responde como se não existisse (não revela o atendimento).
    await exigirAcessoPaciente(usuario, 'PACIENTE_VER', atendimento.id_paciente).catch((erro) => {
      if (erro.status === 404 || erro.status === 403) throw notFound('Atendimento não encontrado.');
      throw erro;
    });
    const [clinicas, equipe] = await Promise.all([
      atendimentosClinicasRepository.listar(idAtendimento),
      atendimentosParticipantesRepository.listar(idAtendimento),
    ]);
    return { ...atendimento, lista_clinicas: clinicas, equipe };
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

  clinicasOpcoes: () => clinicasRepository.opcoes(),
};

module.exports = atendimentosService;
