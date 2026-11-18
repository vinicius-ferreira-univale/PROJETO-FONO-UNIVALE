// Relatórios da coordenação (RF45, RF46). Só exibição: decisões (ex.: desligar paciente) são da clínica.
const { badRequest } = require('../../shared/errors');
const { filtroEscopoPaciente } = require('../../shared/escopo');
const { agora, periodo } = require('../../shared/utils/datas');
const auditoria = require('../auditoria/auditoria.service');
const relatoriosRepository = require('./relatorios.repository');
const atendimentosRepository = require('../atendimentos/atendimentos.repository');

const MAX_DIAS = 400; // um ano letivo com folga
const LIMITE_FALTAS = 3; // RN24: limite interno de faltas não justificadas por semestre

function intervalo({ inicio, fim }) {
  const dias = (Date.parse(fim) - Date.parse(inicio)) / 86_400_000;
  if (dias < 0) throw badRequest('A data final não pode ser antes da inicial.');
  if (dias > MAX_DIAS) throw badRequest(`Escolha um período de até ${MAX_DIAS} dias.`);
  return periodo(inicio, fim);
}

const relatoriosService = {
  LIMITE_FALTAS,

  async faltas(usuario, filtros) {
    const pacientes = await relatoriosRepository.faltasPorPaciente({
      ...intervalo(filtros),
      escopo: filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'pc.id_paciente'),
    });
    return { limite_faltas: LIMITE_FALTAS, pacientes }; // SUM já vem como número (decimalNumbers no pool)
  },

  /** Mostra a justificativa de cada falta: cada atendimento listado grava VIEW (LGPD). */
  async faltasDoPaciente(usuario, idPaciente, filtros, ctx) {
    const faltas = await relatoriosRepository.faltasDoPaciente({
      idPaciente,
      ...intervalo(filtros),
      escopo: filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'pc.id_paciente'),
    });
    for (const f of faltas) await auditoria.registrarAcesso(ctx, 'ATENDIMENTOS', f.id_atendimento);
    return faltas;
  },

  /** RF46: participação dos extensionistas (C5) e substituições deduzidas (C5b) no período. */
  async extensionistas(usuario, filtros) {
    const consulta = { ...intervalo(filtros), escopo: filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'pc.id_paciente') };
    const [alunos, substituicoes] = await Promise.all([
      relatoriosRepository.participacaoAlunos(consulta),
      relatoriosRepository.substituicoes(consulta),
    ]);
    return { alunos, substituicoes };
  },

  /**
   * Atendimentos do período (13.1): a mesma lista da agenda, com período longo (até 400 dias) e filtros.
   * Sem o motivo da falta/cancelamento (pode ter dado de saúde): ele só aparece em `cancelamentos`, com VIEW.
   */
  async atendimentos(usuario, filtros) {
    const { inicio, fim } = intervalo(filtros);
    const lista = await atendimentosRepository.listar({
      escopo: filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'a.id_paciente'),
      inicio,
      fim,
      idClinica: filtros.id_clinica,
      situacao: filtros.situacao,
    });
    return lista.map(({ justificativa_situacao: _motivo, ...a }) => a);
  },

  /** Pacientes (13.3): situação, aluno responsável, último/próximo atendimento e realizados no período. */
  async pacientes(usuario, filtros) {
    return relatoriosRepository.pacientes({
      ...intervalo(filtros),
      agora: agora(),
      escopo: filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'pc.id_paciente'),
    });
  },

  /** Acadêmico (13.4): alunos (carga de pacientes, atendimentos no período) e matrículas por grupo e período. */
  async academico(usuario, filtros) {
    const { inicio, fim } = intervalo(filtros);
    const [alunos, matriculas] = await Promise.all([
      relatoriosRepository.alunos({ inicio, fim }),
      relatoriosRepository.matriculasPorGrupo(),
    ]);
    return { alunos, matriculas };
  },

  /** Documentos clínicos (13.5): lista dos 4 tipos criados no período + atendimentos sem evolução. Sem conteúdo clínico. */
  async documentos(usuario, filtros) {
    const { inicio, fim } = intervalo(filtros);
    const escopo = filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'pc.id_paciente');
    const [documentos, semEvolucao] = await Promise.all([
      relatoriosRepository.documentos({ inicio, fim, escopo }),
      relatoriosRepository.semEvolucao({ inicio, fim, agora: agora(), escopo }),
    ]);
    return { documentos, sem_evolucao: semEvolucao };
  },

  /** Cancelamentos e remarcações com motivo (13.2): mostra a justificativa, então cada um grava VIEW (LGPD). */
  async cancelamentos(usuario, filtros, ctx) {
    const lista = await relatoriosRepository.cancelamentos({
      ...intervalo(filtros),
      escopo: filtroEscopoPaciente(usuario, 'RELATORIO_VER', 'pc.id_paciente'),
    });
    for (const c of lista) await auditoria.registrarAcesso(ctx, 'ATENDIMENTOS', c.id_atendimento);
    return lista;
  },
};

module.exports = relatoriosService;
