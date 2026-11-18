// Agrupamentos dos atendimentos do período (13.2): calculados na tela, a partir da mesma lista do relatório geral.
import { diaSemana } from '../../lib/format';

const SITUACOES = ['AGENDADO', 'REALIZADO', 'FALTOU', 'CANCELADO', 'REMARCADO'];
const ORDEM_DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

/** Presença = realizados ÷ (realizados + faltas). Sem nenhum dos dois: null. */
export function presenca(linha) {
  const base = linha.REALIZADO + linha.FALTOU;
  return base ? Math.round((linha.REALIZADO / base) * 100) : null;
}

/**
 * Agrupa por `chaves(a)` (uma ou várias chaves por atendimento: ex. um atendimento em duas clínicas conta nas duas).
 * `ordem`: 'total' (maior primeiro) ou uma lista fixa de grupos.
 */
export function agrupar(lista, chaves, ordem = 'total') {
  const mapa = new Map();
  for (const a of lista) {
    for (const g of [].concat(chaves(a))) {
      if (!mapa.has(g)) mapa.set(g, { grupo: g, total: 0, ...Object.fromEntries(SITUACOES.map((s) => [s, 0])) });
      const linha = mapa.get(g);
      linha.total += 1;
      linha[a.situacao] += 1;
    }
  }
  const linhas = [...mapa.values()].map((l) => ({ ...l, presenca: presenca(l) }));
  if (ordem === 'total') return linhas.sort((x, y) => y.total - x.total || x.grupo.localeCompare(y.grupo));
  return linhas.sort((x, y) => ordem.indexOf(x.grupo) - ordem.indexOf(y.grupo));
}

export const AGRUPAMENTOS = {
  clinica: {
    rotuloGrupo: 'Clínica',
    chaves: (a) => (a.clinicas ? a.clinicas.split(', ') : ['Sem clínica']),
    nota: 'Atendimento com mais de uma clínica conta em cada uma delas.',
  },
  professor: {
    rotuloGrupo: 'Professor responsável',
    chaves: (a) => a.professor_responsavel || 'Sem professor responsável',
    nota: 'Professor que supervisionou (responsável) o atendimento.',
  },
  dia: {
    rotuloGrupo: 'Dia da semana',
    chaves: (a) => diaSemana(a.data_hora_agendada),
    ordem: ORDEM_DIAS,
  },
  horario: {
    rotuloGrupo: 'Horário',
    chaves: (a) => `${a.data_hora_agendada.slice(11, 13)}h`,
    ordem: Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}h`),
  },
};

export function agruparPor(lista, tipo) {
  const def = AGRUPAMENTOS[tipo];
  return agrupar(lista, def.chaves, def.ordem || 'total');
}
