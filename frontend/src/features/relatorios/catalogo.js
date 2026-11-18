// Catálogo dos relatórios (13.1): nome, aba e o que vai para a impressão/PDF de cada um.
// Relatório novo = uma entrada aqui + a tela dele (RelatoriosPage) + a rota da API. A impressão é a mesma para todos.
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { dataHora, nomeCurto, prontuario, texto } from '../../lib/format';
import { AGRUPAMENTOS, agruparPor, presenca } from './agrupar';
import { useRelatorioAtendimentos, useRelatorioCancelamentos, useRelatorioExtensionistas, useRelatorioFaltas } from './api';

const situacaoTexto = (s) => SITUACAO_ATENDIMENTO[s]?.rotulo || s;

/** Contagem por situação, na ordem do domínio (para totais e resumo). */
export function contarPorSituacao(lista) {
  return Object.keys(SITUACAO_ATENDIMENTO).map((s) => ({ situacao: s, rotulo: situacaoTexto(s), total: lista.filter((a) => a.situacao === s).length }));
}

/** Grupos (abas) da tela de Relatórios, na ordem. */
export const GRUPOS = [
  { id: 'atendimentos', rotulo: 'Atendimentos', icone: 'atendimentos' },
  { id: 'pacientes', rotulo: 'Pacientes', icone: 'paciente' },
  { id: 'academico', rotulo: 'Acadêmico', icone: 'aluno' },
];

const pct = (v) => (v === null ? '—' : `${v}%`);

/** Seção da folha para um agrupamento (clínica, professor, dia, horário). */
const secaoAgrupada = (dados, tipo, titulo) => ({
  titulo,
  colunas: [
    { titulo: AGRUPAMENTOS[tipo].rotuloGrupo, valor: (l) => l.grupo },
    { titulo: 'Total', valor: (l) => l.total, direita: true },
    { titulo: 'Realizados', valor: (l) => l.REALIZADO, direita: true },
    { titulo: 'Faltas', valor: (l) => l.FALTOU, direita: true },
    { titulo: 'Cancelados', valor: (l) => l.CANCELADO, direita: true },
    { titulo: 'Remarcados', valor: (l) => l.REMARCADO, direita: true },
    { titulo: 'Agendados', valor: (l) => l.AGENDADO, direita: true },
    { titulo: 'Presença', valor: (l) => pct(l.presenca), direita: true },
  ],
  linhas: agruparPor(dados, tipo),
});

/** Números gerais de uma lista de atendimentos (resumo das folhas agrupadas). */
const resumoGeral = (dados) => {
  const r = { REALIZADO: 0, FALTOU: 0 };
  for (const a of dados) if (a.situacao in r) r[a.situacao] += 1;
  return [
    { rotulo: 'Atendimentos', valor: dados.length },
    { rotulo: 'Realizados', valor: r.REALIZADO },
    { rotulo: 'Faltas', valor: r.FALTOU },
    { rotulo: 'Presença', valor: pct(presenca(r)) },
  ];
};

export const RELATORIOS = [
  {
    id: 'atendimentos',
    grupo: 'atendimentos',
    rotulo: 'Lista do período',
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
    id: 'por-clinica',
    grupo: 'atendimentos',
    rotulo: 'Por clínica',
    titulo: 'Atendimentos por clínica',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioAtendimentos(periodo, true),
    resumo: resumoGeral,
    secoes: (dados) => [secaoAgrupada(dados, 'clinica')],
  },
  {
    id: 'por-professor',
    grupo: 'atendimentos',
    rotulo: 'Por professor',
    titulo: 'Atendimentos por professor responsável',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioAtendimentos(periodo, true),
    resumo: resumoGeral,
    secoes: (dados) => [secaoAgrupada(dados, 'professor')],
  },
  {
    id: 'dia-horario',
    grupo: 'atendimentos',
    rotulo: 'Dia e horário',
    titulo: 'Atendimentos por dia da semana e horário',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioAtendimentos(periodo, true),
    resumo: resumoGeral,
    secoes: (dados) => [secaoAgrupada(dados, 'dia', 'Por dia da semana'), secaoAgrupada(dados, 'horario', 'Por horário')],
  },
  {
    id: 'cancelamentos',
    grupo: 'atendimentos',
    rotulo: 'Cancelamentos e remarcações',
    titulo: 'Cancelamentos e remarcações',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioCancelamentos(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Cancelados', valor: dados.filter((c) => c.situacao === 'CANCELADO').length },
      { rotulo: 'Remarcados', valor: dados.filter((c) => c.situacao === 'REMARCADO').length },
    ],
    secoes: (dados) => [{
      colunas: [
        { titulo: 'Data/hora', valor: (c) => dataHora(c.data_hora_agendada) },
        { titulo: 'Paciente', valor: (c) => c.paciente },
        { titulo: 'Prontuário', valor: (c) => prontuario(c.cod_prontuario) },
        { titulo: 'Situação', valor: (c) => situacaoTexto(c.situacao) },
        { titulo: 'Motivo', valor: (c) => texto(c.justificativa_situacao) },
        { titulo: 'Registrado por', valor: (c) => (c.registrado_por ? nomeCurto(c.registrado_por) : '—') },
      ],
      linhas: dados,
    }],
  },
  {
    id: 'faltas',
    grupo: 'pacientes',
    rotulo: 'Faltas',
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
    grupo: 'academico',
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
