// Pacientes e vínculo com responsáveis (docs/modulos/m02-cadastros.md, m04-pacientes.md).
const { withTransaction } = require('../../config/db');
const { notFound, badRequest } = require('../../shared/errors');
const { filtroEscopoPaciente, exigirAcessoPaciente } = require('../../shared/escopo');
const { limites, meta } = require('../../shared/paginacao');
const { escolher, mergeDefined } = require('../../shared/utils/objetos');
const auditoria = require('../auditoria/auditoria.service');
const pessoasRepository = require('../pessoas/pessoas.repository');
const pacientesRepository = require('./pacientes.repository');
const responsaveisRepository = require('./responsaveis.repository');
const responsaveisPacientesRepository = require('./responsaveisPacientes.repository');
const pacientesAlunosRepository = require('./pacientesAlunos.repository');
const pacientesSituacoesRepository = require('./pacientesSituacoes.repository');
const alunosRepository = require('../pessoas/alunos.repository');
const notificacoes = require('../notificacoes/notificacoes.service');
const { hoje } = require('../../shared/utils/datas');

// Mudanças de situação permitidas (docs/modulos/m04-pacientes.md). Desligar por faltas é sempre decisão manual (RN12).
const TRANSICOES = Object.freeze({
  ATIVO: ['INATIVO', 'ALTA', 'DESLIGADO'],
  INATIVO: ['ATIVO'],
  ALTA: ['ARQUIVADO'],
  DESLIGADO: ['ATIVO', 'ARQUIVADO'],
  ARQUIVADO: [],
});

const CAMPOS_EDITAVEIS = [...pessoasRepository.CAMPOS, ...pacientesRepository.CAMPOS];

async function obterOuFalhar(idPaciente, conexao) {
  const paciente = await pacientesRepository.buscarPorId(idPaciente, conexao);
  if (!paciente) throw notFound('Paciente não encontrado.');
  return paciente;
}

const pacientesService = {
  async listar(usuario, filtros) {
    const escopo = filtroEscopoPaciente(usuario, 'PACIENTE_VER', 'pc.id_paciente');
    const { itens, total } = await pacientesRepository.listar({ escopo, busca: filtros.busca, situacao: filtros.situacao, ...limites(filtros) });
    return { itens, meta: meta(filtros, total) };
  },

  /** Ficha do paciente: dados + responsáveis. Abrir a ficha grava VIEW na auditoria (LGPD). */
  async obter(usuario, idPaciente, ctx) {
    await exigirAcessoPaciente(usuario, 'PACIENTE_VER', idPaciente);
    const paciente = await obterOuFalhar(idPaciente);
    const responsaveis = await responsaveisPacientesRepository.listarDoPaciente(idPaciente);
    const alunosHistorico = await pacientesAlunosRepository.historico(idPaciente);
    const situacoesHistorico = await pacientesSituacoesRepository.historico(idPaciente);
    await auditoria.registrarAcesso(ctx, 'PACIENTES', idPaciente);
    return {
      ...paciente, responsaveis, alunos_historico: alunosHistorico, situacoes_historico: situacoesHistorico,
      situacoes_possiveis: TRANSICOES[paciente.situacao] || [],
    };
  },

  async criar(dados, ctx) {
    return withTransaction(async (cx) => {
      const idPessoa = await pessoasRepository.inserir('PACIENTE', dados, cx);
      const idPaciente = await pacientesRepository.inserir(idPessoa, dados, cx);
      const criado = await pacientesRepository.buscarPorId(idPaciente, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'PACIENTES', idRegistro: idPaciente, depois: criado }, cx);
      return criado;
    });
  },

  async atualizar(idPaciente, dados, ctx) {
    return withTransaction(async (cx) => {
      const antes = await obterOuFalhar(idPaciente, cx);
      const novo = mergeDefined(escolher(antes, CAMPOS_EDITAVEIS), escolher(dados, CAMPOS_EDITAVEIS));
      await pessoasRepository.atualizar(antes.id_pessoa, escolher(novo, pessoasRepository.CAMPOS), cx);
      await pacientesRepository.atualizar(idPaciente, escolher(novo, pacientesRepository.CAMPOS), cx);
      const depois = await pacientesRepository.buscarPorId(idPaciente, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'PACIENTES', idRegistro: idPaciente, antes, depois }, cx);
      return depois;
    });
  },

  /**
   * Liga um responsável ao paciente: existente (id_responsavel) ou novo (novo: { nome_completo, … }), na mesma operação.
   */
  async vincularResponsavel(idPaciente, { id_responsavel, novo, grau_parentesco, observacao }, ctx) {
    return withTransaction(async (cx) => {
      await obterOuFalhar(idPaciente, cx);
      let idResponsavel = id_responsavel;
      if (novo) {
        const idPessoa = await pessoasRepository.inserir('RESPONSAVEL', novo, cx);
        idResponsavel = await responsaveisRepository.inserir(idPessoa, cx);
        await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'RESPONSAVEIS', idRegistro: idResponsavel, depois: novo }, cx);
      } else if (!(await responsaveisRepository.buscarPorId(idResponsavel, cx))) {
        throw notFound('Responsável não encontrado.');
      }
      const vinculo = { id_responsavel: idResponsavel, id_paciente: idPaciente, grau_parentesco, observacao };
      const idVinculo = await responsaveisPacientesRepository.inserir(vinculo, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.INSERT, tabela: 'RESPONSAVEIS_PACIENTES', idRegistro: idVinculo, depois: vinculo }, cx);
      return responsaveisPacientesRepository.listarDoPaciente(idPaciente, cx);
    });
  },

  async atualizarVinculo(idPaciente, idVinculo, dados, ctx) {
    return withTransaction(async (cx) => {
      const antes = await responsaveisPacientesRepository.buscarPorId(idVinculo, cx);
      if (!antes || antes.id_paciente !== idPaciente) throw notFound('Vínculo não encontrado.');
      const novo = mergeDefined(antes, escolher(dados, ['grau_parentesco', 'observacao']));
      await responsaveisPacientesRepository.atualizar(idVinculo, novo, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.UPDATE, tabela: 'RESPONSAVEIS_PACIENTES', idRegistro: idVinculo, antes, depois: novo }, cx);
      return responsaveisPacientesRepository.listarDoPaciente(idPaciente, cx);
    });
  },

  /** Desfaz o vínculo (não apaga o responsável nem o paciente). */
  async desvincular(idPaciente, idVinculo, ctx) {
    return withTransaction(async (cx) => {
      const antes = await responsaveisPacientesRepository.buscarPorId(idVinculo, cx);
      if (!antes || antes.id_paciente !== idPaciente) throw notFound('Vínculo não encontrado.');
      await responsaveisPacientesRepository.excluir(idVinculo, cx);
      await auditoria.registrar(ctx, { acao: auditoria.ACOES.DELETE, tabela: 'RESPONSAVEIS_PACIENTES', idRegistro: idVinculo, antes }, cx);
      return responsaveisPacientesRepository.listarDoPaciente(idPaciente, cx);
    });
  },

  /**
   * Define ou troca o aluno responsável (RN09): encerra o vínculo atual (data de fim = hoje, com motivo)
   * e cria o novo, na mesma transação. Gera o aviso PACIENTE_ATRIBUIDO.
   */
  /** RF14/RN11: muda a situação com motivo, gravando o histórico. Ex.: ATIVO → DESLIGADO "3 faltas sem justificativa". */
  async mudarSituacao(idPaciente, { situacao, motivo }, ctx) {
    return withTransaction(async (cx) => {
      const atual = await pacientesSituacoesRepository.travarSituacao(idPaciente, cx);
      if (!atual) throw notFound('Paciente não encontrado.');
      if (atual === situacao) throw badRequest('O paciente já está nesta situação.');
      if (!TRANSICOES[atual]?.includes(situacao)) {
        throw badRequest(`Não é possível passar de ${atual} para ${situacao}.`, [{ campo: 'situacao', mensagem: 'Mudança não permitida.' }]);
      }
      const idHistorico = await pacientesSituacoesRepository.inserir({
        id_paciente: idPaciente, situacao_anterior: atual, situacao_nova: situacao, motivo, id_pessoa_registro: ctx.idPessoa,
      }, cx);
      await pacientesSituacoesRepository.gravarSituacao(idPaciente, situacao, cx);
      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'PACIENTES', idRegistro: idPaciente,
        antes: { situacao: atual }, depois: { situacao, motivo, id_paciente_situacao_historico: idHistorico },
      }, cx);
      return { situacao, situacoes_possiveis: TRANSICOES[situacao], historico: await pacientesSituacoesRepository.historico(idPaciente, cx) };
    });
  },

  async trocarAlunoResponsavel(idPaciente, { id_aluno, motivo }, ctx) {
    return withTransaction(async (cx) => {
      const paciente = await obterOuFalhar(idPaciente, cx);
      const aluno = await alunosRepository.buscarPorId(id_aluno, cx);
      if (!aluno) throw notFound('Aluno não encontrado.');
      if (aluno.situacao !== 'ATIVO') throw badRequest('Este aluno não está ativo.');

      const atual = await pacientesAlunosRepository.atualParaTroca(idPaciente, cx);
      if (atual?.id_aluno === id_aluno) throw badRequest('Este aluno já é o responsável atual.');
      if (atual && !motivo) {
        throw badRequest('Informe o motivo da troca.', [{ campo: 'motivo', mensagem: 'Informe o motivo da troca.' }]);
      }

      const dataHoje = hoje();
      if (atual) await pacientesAlunosRepository.encerrar(atual.id_paciente_aluno, { dataFim: dataHoje, motivo }, cx);
      const idVinculo = await pacientesAlunosRepository.inserir(
        { id_paciente: idPaciente, id_aluno, data_inicio: dataHoje, id_pessoa_registro: ctx.idPessoa }, cx,
      );

      await auditoria.registrar(ctx, {
        acao: auditoria.ACOES.UPDATE, tabela: 'PACIENTES_ALUNOS', idRegistro: idVinculo,
        antes: atual, depois: { id_aluno, data_inicio: dataHoje, motivo_troca: motivo ?? null },
      }, cx);
      await notificacoes.notificar(ctx, {
        evento: notificacoes.EVENTOS.PACIENTE_ATRIBUIDO,
        mensagem: `Paciente ${paciente.nome_completo} (pront. ${paciente.cod_prontuario || 'sem número'}) agora com ${aluno.nome_completo}.`,
        tabela: 'PACIENTES', idRegistro: idPaciente,
      }, cx);
      return pacientesAlunosRepository.historico(idPaciente, cx);
    });
  },

  validarVinculo({ id_responsavel, novo }) {
    if (Boolean(id_responsavel) === Boolean(novo)) throw badRequest('Escolha um responsável já cadastrado ou cadastre um novo.');
  },
};

module.exports = pacientesService;
