// Formatação para a tela — única fonte (HARNESS). A API devolve datas como texto no horário de Brasília
// ('2026-11-12' ou '2026-11-12 14:00:00'); aqui só reorganizamos, sem converter fuso.

const vazio = (v) => v === null || v === undefined || v === '';

/** '2026-11-12' ou '2026-11-12 14:00:00' → '12/11/2026' */
export function data(valor) {
  if (vazio(valor)) return '—';
  const [a, m, d] = String(valor).slice(0, 10).split('-');
  return d && m && a ? `${d}/${m}/${a}` : String(valor);
}

/** '2026-11-12 14:05:00' → '14:05' */
export function hora(valor) {
  if (vazio(valor)) return '—';
  const h = String(valor).slice(11, 16);
  return h || '—';
}

/** '2026-11-12 14:05:00' → '12/11/2026 14:05' */
export function dataHora(valor) {
  if (vazio(valor)) return '—';
  return `${data(valor)} ${hora(valor)}`;
}

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
/** '2026-11-12' → 'quinta' */
export function diaSemana(valor) {
  if (vazio(valor)) return '';
  const [a, m, d] = String(valor).slice(0, 10).split('-').map(Number);
  return DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
}

/** Hoje em Brasília como 'AAAA-MM-DD'. */
export function hojeISO() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

/** Agora em Brasília como 'AAAA-MM-DD HH:MM:SS' (ex.: "gerado em" das impressões). */
export function agoraISO() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'medium' }).format(new Date());
}

/**
 * Idade a partir da data de nascimento. Abaixo de 3 anos mostra meses (útil na clínica infantil).
 * idade('2020-07-02', '2026-11-12') → '6 anos' · idade('2025-01-10') → '1 ano e 10 meses'
 */
export function idade(nascimento, referencia = hojeISO()) {
  if (vazio(nascimento)) return '—';
  const [an, mn, dn] = String(nascimento).slice(0, 10).split('-').map(Number);
  const [ar, mr, dr] = String(referencia).slice(0, 10).split('-').map(Number);
  let meses = (ar - an) * 12 + (mr - mn) - (dr < dn ? 1 : 0);
  if (meses < 0) return '—';
  const anos = Math.floor(meses / 12);
  meses %= 12;
  const txtAnos = `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
  const txtMeses = `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  if (anos === 0) return txtMeses;
  if (anos < 3 && meses > 0) return `${txtAnos} e ${txtMeses}`;
  return txtAnos;
}

/** '12345678901' → '123.456.789-01' */
export function cpf(valor) {
  if (vazio(valor)) return '—';
  const n = String(valor).replace(/\D/g, '');
  return n.length === 11 ? n.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : String(valor);
}

/** '33999990001' → '(33) 99999-0001' */
export function telefone(valor) {
  if (vazio(valor)) return '—';
  const n = String(valor).replace(/\D/g, '');
  if (n.length === 11) return n.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  if (n.length === 10) return n.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  return String(valor);
}

/** 'Ana Paula Mendes Oliveira' → 'Ana Oliveira' */
export function nomeCurto(nome) {
  if (vazio(nome)) return '—';
  const partes = String(nome).trim().split(/\s+/);
  return partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1]}` : partes[0];
}

/** Valor ou travessão. */
/** Número do prontuário (opcional desde a 12.15): "sem número" quando vazio. */
export function prontuario(valor) {
  return valor || 'sem número';
}

/** Instagram: "@usuario" ou "—". */
export function instagram(valor) {
  return valor ? `@${valor}` : '—';
}

export function texto(valor) {
  return vazio(valor) ? '—' : String(valor);
}

/** 1 → '1 falta' · 2 → '2 faltas' */
export function plural(n, singular, pluralTexto = `${singular}s`) {
  return `${n} ${n === 1 ? singular : pluralTexto}`;
}

/** 1536 → '1,5 KB' · 734003200 → '700 MB' */
export function tamanhoArquivo(bytes) {
  const n = Number(bytes) || 0;
  const unidades = ['bytes', 'KB', 'MB', 'GB'];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < unidades.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v.toLocaleString('pt-BR', { maximumFractionDigits: i ? 1 : 0 })} ${unidades[i]}`;
}

/** '2026-11-17' → 'novembro de 2026' */
export function mesAno(valor) {
  if (!valor) return '—';
  const [a, m] = String(valor).slice(0, 7).split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, 15)).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
