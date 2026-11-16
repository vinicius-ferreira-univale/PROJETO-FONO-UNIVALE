// Contas com datas 'AAAA-MM-DD' (sem fuso: tudo em UTC por dentro, só para somar dias).

function paraData(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

function paraIso(data) {
  return data.toISOString().slice(0, 10);
}

/** somarDias('2026-11-12', 1) → '2026-11-13' */
export function somarDias(iso, dias) {
  const d = paraData(iso);
  d.setUTCDate(d.getUTCDate() + dias);
  return paraIso(d);
}

/** Segunda-feira da semana da data. */
export function inicioSemana(iso) {
  const d = paraData(iso);
  const dia = d.getUTCDay(); // 0 = domingo
  d.setUTCDate(d.getUTCDate() - (dia === 0 ? 6 : dia - 1));
  return paraIso(d);
}

/** Lista de datas de inicio a fim (inclusive). */
export function diasEntre(inicio, fim) {
  const dias = [];
  for (let d = inicio; d <= fim; d = somarDias(d, 1)) dias.push(d);
  return dias;
}

/** true se é sábado ou domingo. */
export function fimDeSemana(iso) {
  const dia = paraData(iso).getUTCDay();
  return dia === 0 || dia === 6;
}
