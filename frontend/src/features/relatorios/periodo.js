import { hojeISO } from '../../lib/format';

/** Semestre de hoje (jan–jun ou jul–dez): o período padrão dos relatórios, até existir o cadastro de períodos letivos. */
export function semestreAtual(hoje = hojeISO()) {
  const ano = hoje.slice(0, 4);
  return Number(hoje.slice(5, 7)) <= 6
    ? { inicio: `${ano}-01-01`, fim: `${ano}-06-30` }
    : { inicio: `${ano}-07-01`, fim: `${ano}-12-31` };
}
