// Catálogo dos relatórios (13.1): nome, aba e o que vai para a impressão/PDF de cada um.
// Relatório novo = uma entrada aqui + a tela dele (RelatoriosPage) + a rota da API. A impressão é a mesma para todos.
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { dataHora, nomeCurto, prontuario } from '../../lib/format';
import { useRelatorioAtendimentos, useRelatorioExtensionistas, useRelatorioFaltas } from './api';

const situacaoTexto = (s) => SITUACAO_ATENDIMENTO[s]?.rotulo || s;

/** Contagem por situação, na ordem do domínio (para totais e resumo). */
export function contarPorSituacao(lista) {
  return Object.keys(SITUACAO_ATENDIMENTO).map((s) => ({ situacao: s, rotulo: situacaoTexto(s), total: lista.filter((a) => a.situacao === s).length }));
}

export const RELATORIOS = [
  {
    id: 'atendimentos',
    rotulo: 'Atendimentos',
    icone: 'atendimentos',
    titulo: 'Atendimentos do período',
    orientacao: 'paisagem',
    useDados: (periodo, filtros) => useRelatorioAtendimentos(periodo, true, filtros.situacao),
    resumo: (dados) => [
      { rotulo: 'Total', valor: dados.length },
      ...contarPorSituacao(dados).filter((c) => c.total).map((c) => ({ rotulo: c.rotulo, valor: c.total })),
    ],
    secoes: (dados) => [{
      colunas: [
        { titulo: 'Data/hora', valor: (a) => dataHora(a.data_hora_agendada) },
        { titulo: 'Paciente', valor: (a) => a.paciente },
        { titulo: 'Prontuário', valor: (a) => prontuario(a.cod_prontuario) },
        { titulo: 'Professor', valor: (a) => (a.professor_responsavel ? nomeCurto(a.professor_responsavel) : '—') },
        { titulo: 'Clínica', valor: (a) => a.clinicas || '—' },
        { titulo: 'Situação', valor: (a) => situacaoTexto(a.situacao) },
      ],
      linhas: dados,
    }],
  },
  {
    id: 'faltas',
    rotulo: 'Pacientes',
    icone: 'paciente',
    titulo: 'Faltas por paciente',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioFaltas(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Pacientes com falta', valor: dados.pacientes.length },
      { rotulo: 'Faltas justificadas', valor: dados.pacientes.reduce((t, p) => t + p.faltas_justificadas, 0) },
      { rotulo: 'Faltas não justificadas', valor: dados.pacientes.reduce((t, p) => t + p.faltas_nao_justificadas, 0) },
      { rotulo: 'Limite interno por semestre', valor: dados.limite_faltas },
    ],
    secoes: (dados) => [{
      colunas: [
        { titulo: 'Paciente', valor: (p) => p.paciente },
        { titulo: 'Prontuário', valor: (p) => prontuario(p.cod_prontuario) },
        { titulo: 'Atendimentos', valor: (p) => p.atendimentos, direita: true },
        { titulo: 'Justificadas', valor: (p) => p.faltas_justificadas, direita: true },
        { titulo: 'Não justificadas', valor: (p) => p.faltas_nao_justificadas, direita: true },
      ],
      linhas: dados.pacientes,
    }],
  },
  {
    id: 'extensionistas',
    rotulo: 'Extensionistas',
    icone: 'aluno',
    titulo: 'Participação dos extensionistas',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioExtensionistas(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Extensionistas', valor: dados.alunos.length },
      { rotulo: 'Atendimentos (soma)', valor: dados.alunos.reduce((t, a) => t + a.total_atendimentos, 0) },
      { rotulo: 'Substituições', valor: dados.substituicoes.length },
    ],
    secoes: (dados) => [
      {
        colunas: [
          { titulo: 'Aluno', valor: (a) => a.aluno },
          { titulo: 'RA', valor: (a) => a.ra },
          { titulo: 'Executou', valor: (a) => a.executou, direita: true },
          { titulo: 'Acompanhou', valor: (a) => a.acompanhou, direita: true },
          { titulo: 'Total', valor: (a) => a.total_atendimentos, direita: true },
          { titulo: 'Pacientes', valor: (a) => a.pacientes, direita: true },
        ],
        linhas: dados.alunos,
      },
      {
        titulo: 'Substituições',
        colunas: [
          { titulo: 'Data/hora', valor: (s) => dataHora(s.data_hora_agendada) },
          { titulo: 'Paciente', valor: (s) => s.paciente },
          { titulo: 'Responsável na data', valor: (s) => s.aluno_responsavel_na_data },
          { titulo: 'Executou', valor: (s) => s.executaram || 'ninguém registrado' },
        ],
        linhas: dados.substituicoes,
      },
    ],
  },
];

export const relatorioPorId = (id) => RELATORIOS.find((r) => r.id === id) || RELATORIOS[0];
