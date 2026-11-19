// Catálogo dos relatórios (13.1): nome, aba e o que vai para a impressão/PDF de cada um.
// Relatório novo = uma entrada aqui + a tela dele (RelatoriosPage) + a rota da API. A impressão é a mesma para todos.
import { SITUACAO_ATENDIMENTO, SITUACAO_DOCUMENTO, SITUACAO_PACIENTE, TIPO_FORMULARIO, rotulo } from '../../lib/dominio';
import {
  cpf, data, dataHora, diaSemana, idade, instagram, nomeCurto, prontuario, telefone, texto,
} from '../../lib/format';
import { AGRUPAMENTOS, agruparPor, presenca } from './agrupar';
import { useRelatorioAcademico, useRelatorioAtendimentos, useRelatorioComparativo, useRelatorioCancelamentos, useRelatorioDocumentos, useRelatorioExtensionistas, useRelatorioFaltas, useRelatorioPacientes } from './api';
import { novosNoPeriodo, porFaixa, porSituacao, semAtendimento } from './pacientes';
import { alunosSemPaciente, cargaDeAlunos } from './AcademicoRelatorio';
import { comparacao, porMes, textoVariacao } from './bi';
import {
  NOME_DOCUMENTO, anamnesesPorTipo, duracao, horasAteAprovar, pendenciasPorAutor, pendentes, porAprovador, porTipoDocumento, tempoAteAprovar,
} from './documentos';

const situacaoTexto = (s) => SITUACAO_ATENDIMENTO[s]?.rotulo || s;
const situacaoDoc = (s) => SITUACAO_DOCUMENTO[s]?.rotulo || s;

/** Contagem por situação, na ordem do domínio (para totais e resumo). */
export function contarPorSituacao(lista) {
  return Object.keys(SITUACAO_ATENDIMENTO).map((s) => ({ situacao: s, rotulo: situacaoTexto(s), total: lista.filter((a) => a.situacao === s).length }));
}

/** Grupos (abas) da tela de Relatórios, na ordem. */
export const GRUPOS = [
  { id: 'visao', rotulo: 'Visão geral', icone: 'relatorios' },
  { id: 'atendimentos', rotulo: 'Atendimentos', icone: 'atendimentos' },
  { id: 'pacientes', rotulo: 'Pacientes', icone: 'paciente' },
  { id: 'academico', rotulo: 'Acadêmico', icone: 'aluno' },
  { id: 'documentos', rotulo: 'Documentos', icone: 'documentos' },
];

const pct = (v) => (v === null ? '—' : `${v}%`);
const ou = (v) => (v === null || v === undefined || v === '' ? '—' : v);
const fone = (v) => (v ? telefone(v) : '—');
const simNao = (v) => (v ? 'Sim' : 'Não');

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

/** Colunas da folha para listas de pacientes (13.3). */
// Colunas com `extra: true` começam desmarcadas; quem usa marca nas caixinhas (13.8).
const colunasPacientes = (ultima = 'ultimo') => [
  { titulo: 'Paciente', valor: (p) => p.paciente },
  { titulo: 'Prontuário', valor: (p) => prontuario(p.cod_prontuario) },
  { titulo: 'Local do prontuário', valor: (p) => ou(p.local_fisico_prontuario), extra: true },
  { titulo: 'Nascimento', valor: (p) => (p.data_nascimento ? data(p.data_nascimento) : '—'), extra: true },
  { titulo: 'Idade', valor: (p) => (p.data_nascimento ? idade(p.data_nascimento) : '—') },
  { titulo: 'CPF', valor: (p) => (p.cpf ? cpf(p.cpf) : '—'), extra: true },
  { titulo: 'CNS', valor: (p) => ou(p.cns), extra: true },
  { titulo: 'Situação', valor: (p) => SITUACAO_PACIENTE[p.situacao]?.rotulo || p.situacao },
  { titulo: 'Responsáveis', valor: (p) => ou(p.responsaveis) },
  { titulo: 'Contato dos responsáveis', valor: (p) => ou(p.contatos_responsaveis), extra: true },
  { titulo: 'Telefone', valor: (p) => fone(p.telefone), extra: true },
  { titulo: 'WhatsApp', valor: (p) => fone(p.whatsapp), extra: true },
  { titulo: 'E-mail', valor: (p) => ou(p.email), extra: true },
  { titulo: 'Instagram', valor: (p) => (p.instagram ? instagram(p.instagram) : '—'), extra: true },
  { titulo: 'Aluno responsável', valor: (p) => (p.aluno_responsavel ? nomeCurto(p.aluno_responsavel) : '—') },
  { titulo: 'RA do aluno', valor: (p) => ou(p.ra_aluno_responsavel), extra: true },
  { titulo: 'Cadastrado em', valor: (p) => data(p.data_hora_cadastro), extra: ultima !== 'cadastro' },
  { titulo: 'Último atend.', valor: (p) => (p.ultimo_atendimento ? data(p.ultimo_atendimento) : 'nunca'), extra: ultima === 'cadastro' },
  { titulo: 'Próximo', valor: (p) => (p.proximo_atendimento ? data(p.proximo_atendimento) : '—') },
  { titulo: 'Realizados no período', valor: (p) => p.realizados_periodo, direita: true },
  { titulo: 'Faltas no período', valor: (p) => p.faltas_periodo, direita: true, extra: true },
  { titulo: 'Realizados (desde o início)', valor: (p) => p.realizados_total, direita: true, extra: true },
];

const colunasAlunos = [
  { titulo: 'Aluno', valor: (a) => a.aluno },
  { titulo: 'RA', valor: (a) => a.ra },
  { titulo: 'E-mail', valor: (a) => ou(a.email), extra: true },
  { titulo: 'Telefone', valor: (a) => fone(a.telefone), extra: true },
  { titulo: 'WhatsApp', valor: (a) => fone(a.whatsapp), extra: true },
  { titulo: 'Pacientes (nomes)', valor: (a) => ou(a.nomes_pacientes), extra: true },
  { titulo: 'Grupo (período)', valor: (a) => a.grupos || 'sem matrícula ativa' },
  { titulo: 'Pacientes atuais', valor: (a) => a.pacientes_atuais, direita: true },
  { titulo: 'Atendimentos no período', valor: (a) => a.atendimentos_periodo, direita: true },
];

const secaoTempo = (dados, chave, titulo, rotuloGrupo) => ({
  titulo,
  colunas: [
    { titulo: rotuloGrupo, valor: (l) => l.grupo },
    { titulo: 'Aprovados', valor: (l) => l.aprovados, direita: true },
    { titulo: 'Média', valor: (l) => duracao(l.media), direita: true },
    { titulo: 'Mediana', valor: (l) => duracao(l.mediana), direita: true },
    { titulo: 'Mais demorado', valor: (l) => duracao(l.maximo), direita: true },
  ],
  linhas: tempoAteAprovar(dados.documentos, chave),
});

export const RELATORIOS = [
  {
    id: 'visao-painel',
    grupo: 'visao',
    rotulo: 'Painel do período',
    titulo: 'Painel do período (comparado ao período anterior)',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioComparativo(periodo, true),
    resumo: (dados) => comparacao(dados.atual, dados.anterior).map((l) => ({
      rotulo: l.rotulo,
      valor: `${l.pontos ? (l.atual === null ? '—' : `${l.atual}%`) : l.atual} (${textoVariacao(l.variacao, l.pontos)})`,
    })),
    secoes: (dados, ctx) => [
      {
        titulo: `Comparação com o período anterior (${data(dados.periodoAnterior.inicio)} a ${data(dados.periodoAnterior.fim)})`,
        colunas: [
          { titulo: 'Indicador', valor: (l) => l.rotulo },
          { titulo: 'Período', valor: (l) => (l.pontos ? (l.atual === null ? '—' : `${l.atual}%`) : l.atual), direita: true },
          { titulo: 'Anterior', valor: (l) => (l.pontos ? (l.anterior === null ? '—' : `${l.anterior}%`) : l.anterior), direita: true },
          { titulo: 'Variação', valor: (l) => textoVariacao(l.variacao, l.pontos), direita: true },
        ],
        linhas: comparacao(dados.atual, dados.anterior),
      },
      {
        titulo: 'Por mês',
        colunas: [
          { titulo: 'Mês', valor: (m) => `${m.mes.slice(5, 7)}/${m.mes.slice(0, 4)}` },
          { titulo: 'Total', valor: (m) => m.total, direita: true },
          { titulo: 'Realizados', valor: (m) => m.REALIZADO, direita: true },
          { titulo: 'Faltas', valor: (m) => m.FALTOU, direita: true },
          { titulo: 'Cancelados', valor: (m) => m.CANCELADO, direita: true },
          { titulo: 'Remarcados', valor: (m) => m.REMARCADO, direita: true },
          { titulo: 'Agendados', valor: (m) => m.AGENDADO, direita: true },
        ],
        linhas: porMes(dados.atual, ctx.periodo),
      },
      secaoAgrupada(dados.atual, 'clinica', 'Por clínica'),
      secaoAgrupada(dados.atual, 'professor', 'Por professor responsável'),
    ],
  },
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
        { titulo: 'Dia da semana', valor: (a) => diaSemana(a.data_hora_agendada), extra: true },
        { titulo: 'Realizado em', valor: (a) => (a.data_hora_atendimento ? dataHora(a.data_hora_atendimento) : '—'), extra: true },
        { titulo: 'Paciente', valor: (a) => a.paciente },
        { titulo: 'Prontuário', valor: (a) => prontuario(a.cod_prontuario) },
        { titulo: 'Idade', valor: (a) => (a.data_nascimento ? idade(a.data_nascimento) : '—'), extra: true },
        { titulo: 'Telefone do paciente', valor: (a) => fone(a.whatsapp || a.telefone), extra: true },
        { titulo: 'Responsáveis', valor: (a) => ou(a.responsaveis), extra: true },
        { titulo: 'Contato dos responsáveis', valor: (a) => ou(a.contatos_responsaveis), extra: true },
        { titulo: 'Professor', valor: (a) => (a.professor_responsavel ? nomeCurto(a.professor_responsavel) : '—') },
        { titulo: 'Aluno responsável', valor: (a) => (a.aluno_responsavel ? nomeCurto(a.aluno_responsavel) : '—'), extra: true },
        { titulo: 'Alunos que executaram', valor: (a) => ou(a.alunos_executaram), extra: true },
        { titulo: 'Alunos que acompanharam', valor: (a) => ou(a.alunos_acompanharam), extra: true },
        { titulo: 'Clínica', valor: (a) => a.clinicas || '—' },
        { titulo: 'Situação', valor: (a) => situacaoTexto(a.situacao) },
        { titulo: 'Falta justificada', valor: (a) => (a.situacao === 'FALTOU' ? simNao(a.falta_justificada) : '—'), extra: true },
        { titulo: 'Evolução', valor: (a) => (a.situacao_evolucao ? situacaoDoc(a.situacao_evolucao) : 'Sem evolução'), extra: true },
        { titulo: 'Situação registrada por', valor: (a) => (a.registrado_por ? nomeCurto(a.registrado_por) : '—'), extra: true },
        { titulo: 'Situação registrada em', valor: (a) => (a.data_hora_situacao ? dataHora(a.data_hora_situacao) : '—'), extra: true },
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
        { titulo: 'Registrado em', valor: (c) => (c.data_hora_situacao ? dataHora(c.data_hora_situacao) : '—'), extra: true },
      ],
      linhas: dados,
    }],
  },
  {
    id: 'pacientes-situacao',
    grupo: 'pacientes',
    rotulo: 'Por situação',
    titulo: 'Pacientes por situação',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioPacientes(periodo, true),
    resumo: (dados) => [{ rotulo: 'Total', valor: dados.length }, ...porSituacao(dados).filter((s) => s.total).map((s) => ({ rotulo: s.rotulo, valor: s.total }))],
    secoes: (dados) => [{ colunas: colunasPacientes(), linhas: dados }],
  },
  {
    id: 'pacientes-novos',
    grupo: 'pacientes',
    rotulo: 'Novos no período',
    titulo: 'Pacientes novos no período',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioPacientes(periodo, true),
    resumo: (dados, ctx) => [{ rotulo: 'Novos no período', valor: novosNoPeriodo(dados, ctx.periodo).length }],
    secoes: (dados, ctx) => [{ colunas: colunasPacientes('cadastro'), linhas: novosNoPeriodo(dados, ctx.periodo) }],
  },
  {
    id: 'pacientes-sem-atendimento',
    grupo: 'pacientes',
    rotulo: 'Sem atendimento',
    titulo: 'Pacientes ativos sem atendimento recente',
    orientacao: 'paisagem',
    filtroTexto: (ctx) => `Sem atendimento realizado há mais de ${ctx.dias} dias`,
    useDados: (periodo) => useRelatorioPacientes(periodo, true),
    resumo: (dados, ctx) => [
      { rotulo: `Sem atendimento há +${ctx.dias} dias`, valor: semAtendimento(dados, ctx.dias).length },
      { rotulo: 'Nunca atendidos', valor: semAtendimento(dados, ctx.dias).filter((p) => !p.ultimo_atendimento).length },
    ],
    secoes: (dados, ctx) => [{ colunas: colunasPacientes(), linhas: semAtendimento(dados, ctx.dias) }],
  },
  {
    id: 'pacientes-faixa-etaria',
    grupo: 'pacientes',
    rotulo: 'Faixa etária',
    titulo: 'Pacientes por faixa etária',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioPacientes(periodo, true),
    resumo: (dados) => [{ rotulo: 'Pacientes', valor: dados.length }, { rotulo: 'Ativos', valor: dados.filter((p) => p.situacao === 'ATIVO').length }],
    secoes: (dados) => [{
      colunas: [
        { titulo: 'Faixa etária', valor: (f) => f.faixa },
        { titulo: 'Pacientes', valor: (f) => f.total, direita: true },
        { titulo: 'Ativos', valor: (f) => f.ativos, direita: true },
      ],
      linhas: porFaixa(dados),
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
  {
    id: 'academico-carga',
    grupo: 'academico',
    rotulo: 'Pacientes por aluno',
    titulo: 'Pacientes por aluno (carga)',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioAcademico(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Alunos ativos', valor: cargaDeAlunos(dados).length },
      { rotulo: 'Pacientes sob responsabilidade', valor: cargaDeAlunos(dados).reduce((t, a) => t + a.pacientes_atuais, 0) },
      { rotulo: 'Alunos sem paciente', valor: alunosSemPaciente(dados).length },
    ],
    secoes: (dados) => [{ colunas: colunasAlunos, linhas: cargaDeAlunos(dados) }],
  },
  {
    id: 'academico-sem-paciente',
    grupo: 'academico',
    rotulo: 'Alunos sem paciente',
    titulo: 'Alunos ativos sem paciente',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioAcademico(periodo, true),
    resumo: (dados) => [{ rotulo: 'Alunos sem paciente', valor: alunosSemPaciente(dados).length }],
    secoes: (dados) => [{ colunas: colunasAlunos, linhas: alunosSemPaciente(dados) }],
  },
  {
    id: 'academico-matriculas',
    grupo: 'academico',
    rotulo: 'Matrículas por grupo',
    titulo: 'Matrículas por período letivo e grupo',
    orientacao: 'retrato',
    semPeriodo: true,
    useDados: (periodo) => useRelatorioAcademico(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Matrículas ativas', valor: dados.matriculas.reduce((t, m) => t + m.ativas, 0) },
      { rotulo: 'Encerradas/trocadas', valor: dados.matriculas.reduce((t, m) => t + m.outras, 0) },
    ],
    secoes: (dados) => [{
      colunas: [
        { titulo: 'Período', valor: (m) => m.periodo },
        { titulo: 'Grupo', valor: (m) => m.grupo },
        { titulo: 'Ativas', valor: (m) => m.ativas, direita: true },
        { titulo: 'Encerradas/trocadas', valor: (m) => m.outras, direita: true },
      ],
      linhas: dados.matriculas,
    }],
  },
  {
    id: 'documentos-pendencias',
    grupo: 'documentos',
    rotulo: 'Pendências por pessoa',
    titulo: 'Documentos pendentes por pessoa',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioDocumentos(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Pendentes', valor: pendentes(dados.documentos).length },
      { rotulo: 'Rascunhos', valor: dados.documentos.filter((d) => d.situacao === 'RASCUNHO').length },
      { rotulo: 'Aguardando aprovação', valor: dados.documentos.filter((d) => d.situacao === 'AGUARDANDO_APROVACAO').length },
    ],
    secoes: (dados) => [
      {
        titulo: 'Por quem criou',
        colunas: [
          { titulo: 'Pessoa', valor: (l) => l.autor },
          { titulo: 'Rascunhos', valor: (l) => l.RASCUNHO, direita: true },
          { titulo: 'Aguardando aprovação', valor: (l) => l.AGUARDANDO_APROVACAO, direita: true },
          { titulo: 'Total', valor: (l) => l.total, direita: true },
        ],
        linhas: pendenciasPorAutor(dados.documentos),
      },
      {
        titulo: 'Documentos',
        colunas: [
          { titulo: 'Documento', valor: (d) => `${NOME_DOCUMENTO[d.documento]}${d.tipo_formulario ? ` · ${rotulo(TIPO_FORMULARIO, d.tipo_formulario)}` : ''}` },
          { titulo: 'Paciente', valor: (d) => d.paciente },
          { titulo: 'Criado por', valor: (d) => nomeCurto(d.criado_por) },
          { titulo: 'Criado em', valor: (d) => dataHora(d.data_hora_criacao) },
          { titulo: 'Situação', valor: (d) => situacaoDoc(d.situacao) },
        ],
        linhas: pendentes(dados.documentos),
      },
    ],
  },
  {
    id: 'documentos-aprovacao',
    grupo: 'documentos',
    rotulo: 'Tempo até a aprovação',
    titulo: 'Tempo até a aprovação dos documentos',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioDocumentos(periodo, true),
    resumo: (dados) => [{ rotulo: 'Aprovados no período', valor: dados.documentos.filter((d) => horasAteAprovar(d) !== null).length }],
    secoes: (dados) => [
      secaoTempo(dados, porTipoDocumento, 'Por tipo de documento', 'Documento'),
      secaoTempo(dados, porAprovador, 'Por professor que aprovou', 'Professor'),
    ],
  },
  {
    id: 'documentos-anamneses',
    grupo: 'documentos',
    rotulo: 'Anamneses',
    titulo: 'Anamneses por tipo e situação',
    orientacao: 'retrato',
    useDados: (periodo) => useRelatorioDocumentos(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Anamneses', valor: dados.documentos.filter((d) => d.documento === 'ANAMNESE').length },
      { rotulo: 'Inativadas', valor: dados.documentos.filter((d) => d.documento === 'ANAMNESE' && d.situacao === 'INATIVO').length },
    ],
    secoes: (dados) => [{
      colunas: [
        { titulo: 'Tipo', valor: (l) => l.tipo },
        { titulo: 'Rascunho', valor: (l) => l.RASCUNHO, direita: true },
        { titulo: 'Aguardando', valor: (l) => l.AGUARDANDO_APROVACAO, direita: true },
        { titulo: 'Aprovadas', valor: (l) => l.APROVADO, direita: true },
        { titulo: 'Inativadas', valor: (l) => l.INATIVO, direita: true },
        { titulo: 'Total', valor: (l) => l.total, direita: true },
      ],
      linhas: anamnesesPorTipo(dados.documentos),
    }],
  },
  {
    id: 'documentos-sem-evolucao',
    grupo: 'documentos',
    rotulo: 'Evoluções atrasadas',
    titulo: 'Atendimentos sem evolução enviada',
    orientacao: 'paisagem',
    useDados: (periodo) => useRelatorioDocumentos(periodo, true),
    resumo: (dados) => [
      { rotulo: 'Sem evolução', valor: dados.sem_evolucao.filter((a) => !a.situacao_evolucao).length },
      { rotulo: 'Evolução em rascunho', valor: dados.sem_evolucao.filter((a) => a.situacao_evolucao).length },
    ],
    secoes: (dados) => [{
      colunas: [
        { titulo: 'Data', valor: (a) => dataHora(a.data_hora_agendada) },
        { titulo: 'Paciente', valor: (a) => a.paciente },
        { titulo: 'Atendimento', valor: (a) => situacaoTexto(a.situacao) },
        { titulo: 'Professor', valor: (a) => (a.professor_responsavel ? nomeCurto(a.professor_responsavel) : '—') },
        { titulo: 'Alunos', valor: (a) => a.alunos || '—' },
        { titulo: 'Evolução', valor: (a) => (a.situacao_evolucao ? 'Rascunho' : 'Sem evolução') },
        { titulo: 'Há (dias)', valor: (a) => a.dias, direita: true },
      ],
      linhas: dados.sem_evolucao,
    }],
  },
];

export const relatorioPorId = (id) => RELATORIOS.find((r) => r.id === id) || RELATORIOS[0];
