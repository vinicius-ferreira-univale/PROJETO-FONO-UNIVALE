// Regras dos relatórios de pacientes (13.3), usadas na tela e na folha de impressão.
import { somarDias } from '../../lib/datas';
import { SITUACAO_PACIENTE } from '../../lib/dominio';
import { hojeISO } from '../../lib/format';

export const DIAS_SEM_ATENDIMENTO = [30, 60, 90, 180];

/** Anos completos na data de referência (null sem data de nascimento). */
export function anos(nascimento, referencia = hojeISO()) {
  if (!nascimento) return null;
  const [an, mn, dn] = nascimento.slice(0, 10).split('-').map(Number);
  const [ar, mr, dr] = referencia.split('-').map(Number);
  return ar - an - (mr < mn || (mr === mn && dr < dn) ? 1 : 0);
}

/** Faixas usadas na fonoaudiologia infantil e adulta (ajustáveis com a clínica). */
export const FAIXAS = [
  { rotulo: '0 a 2 anos', ate: 2 },
  { rotulo: '3 a 5 anos', ate: 5 },
  { rotulo: '6 a 11 anos', ate: 11 },
  { rotulo: '12 a 17 anos', ate: 17 },
  { rotulo: '18 a 59 anos', ate: 59 },
  { rotulo: '60 anos ou mais', ate: Infinity },
];

export function faixaDe(nascimento) {
  const a = anos(nascimento);
  if (a === null) return 'Sem data de nascimento';
  return FAIXAS.find((f) => a <= f.ate).rotulo;
}

/** Contagem por faixa etária: total e quantos estão ATIVOS. */
export function porFaixa(lista) {
  const ordem = [...FAIXAS.map((f) => f.rotulo), 'Sem data de nascimento'];
  const linhas = ordem.map((faixa) => ({ faixa, total: 0, ativos: 0 }));
  for (const p of lista) {
    const l = linhas.find((x) => x.faixa === faixaDe(p.data_nascimento));
    l.total += 1;
    if (p.situacao === 'ATIVO') l.ativos += 1;
  }
  return linhas.filter((l) => l.total > 0 || l.faixa !== 'Sem data de nascimento');
}

/** Contagem por situação, na ordem do domínio. */
export function porSituacao(lista) {
  return Object.keys(SITUACAO_PACIENTE).map((s) => ({ situacao: s, rotulo: SITUACAO_PACIENTE[s].rotulo, total: lista.filter((p) => p.situacao === s).length }));
}

/** Cadastrados no período (data do cadastro entre início e fim). */
export function novosNoPeriodo(lista, periodo) {
  return lista.filter((p) => p.data_hora_cadastro && p.data_hora_cadastro.slice(0, 10) >= periodo.inicio && p.data_hora_cadastro.slice(0, 10) <= periodo.fim);
}

/** Ativos sem atendimento realizado há `dias` dias (ou que nunca tiveram). Os mais antigos primeiro. */
export function semAtendimento(lista, dias) {
  const limite = somarDias(hojeISO(), -dias);
  return lista
    .filter((p) => p.situacao === 'ATIVO' && (!p.ultimo_atendimento || p.ultimo_atendimento.slice(0, 10) < limite))
    .sort((x, y) => (x.ultimo_atendimento || '').localeCompare(y.ultimo_atendimento || ''));
}
