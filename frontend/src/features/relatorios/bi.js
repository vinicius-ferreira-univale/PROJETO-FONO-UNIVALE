// Painel do período (13.6): indicadores, comparação com o período anterior e série por mês.
import { somarMeses } from '../../lib/datas';
import { presenca } from './agrupar';

/** Números de uma lista de atendimentos. */
export function indicadores(lista) {
  const n = { total: lista.length, REALIZADO: 0, FALTOU: 0, CANCELADO: 0, REMARCADO: 0, AGENDADO: 0 };
  for (const a of lista) n[a.situacao] += 1;
  return { ...n, presenca: presenca(n), pacientes: new Set(lista.map((a) => a.id_paciente)).size };
}

/** Variação percentual do anterior para o atual (null quando não há base de comparação). */
export function variacao(atual, anterior) {
  if (atual === null || anterior === null || anterior === undefined) return null;
  if (anterior === 0) return atual === 0 ? 0 : null;
  return Math.round(((atual - anterior) / anterior) * 100);
}

/** "+12%" / "−5%" / "=" / "—". Para a presença (já em %), a diferença é em pontos percentuais. */
export function textoVariacao(v, pontos = false) {
  if (v === null) return '—';
  if (v === 0) return '=';
  return `${v > 0 ? '+' : '−'}${Math.abs(v)}${pontos ? ' p.p.' : '%'}`;
}

/** Linhas de indicador com o atual, o anterior e a variação (tela e folha). */
export function comparacao(atual, anterior) {
  const a = indicadores(atual);
  const b = indicadores(anterior);
  const linha = (chave, rotulo, pontos = false) => ({
    chave, rotulo, atual: a[chave], anterior: b[chave], pontos,
    variacao: pontos ? (a[chave] === null || b[chave] === null ? null : a[chave] - b[chave]) : variacao(a[chave], b[chave]),
  });
  return [
    linha('total', 'Atendimentos'),
    linha('REALIZADO', 'Realizados'),
    linha('FALTOU', 'Faltas'),
    linha('presenca', 'Presença', true),
    linha('CANCELADO', 'Cancelados'),
    linha('REMARCADO', 'Remarcados'),
    linha('pacientes', 'Pacientes atendidos/agendados'),
  ];
}

/** Série por mês (todos os meses do período, mesmo sem atendimento). */
export function porMes(lista, periodo) {
  const meses = [];
  for (let m = `${periodo.inicio.slice(0, 7)}-01`; m.slice(0, 7) <= periodo.fim.slice(0, 7); m = somarMeses(m, 1)) {
    meses.push({ mes: m.slice(0, 7), total: 0, REALIZADO: 0, AGENDADO: 0, CANCELADO: 0, FALTOU: 0, REMARCADO: 0 });
  }
  for (const a of lista) {
    const linha = meses.find((x) => x.mes === a.data_hora_agendada.slice(0, 7));
    if (linha) { linha.total += 1; linha[a.situacao] += 1; }
  }
  return meses;
}
