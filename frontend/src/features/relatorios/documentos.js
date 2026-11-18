// Regras dos relatórios de documentos clínicos (13.5), usadas na tela e na folha de impressão.
import { TIPO_FORMULARIO, rotulo } from '../../lib/dominio';

export const NOME_DOCUMENTO = { EVOLUCAO: 'Evolução', PTD: 'PTD', PTG: 'PTG', ANAMNESE: 'Anamnese' };
const PENDENTES = ['RASCUNHO', 'AGUARDANDO_APROVACAO'];

export const pendentes = (docs) => docs.filter((d) => PENDENTES.includes(d.situacao));

/** Pendências por autor: rascunhos e aguardando aprovação de cada pessoa (mais pendências primeiro). */
export function pendenciasPorAutor(docs) {
  const mapa = new Map();
  for (const d of pendentes(docs)) {
    if (!mapa.has(d.criado_por)) mapa.set(d.criado_por, { autor: d.criado_por, RASCUNHO: 0, AGUARDANDO_APROVACAO: 0, total: 0 });
    const l = mapa.get(d.criado_por);
    l[d.situacao] += 1;
    l.total += 1;
  }
  return [...mapa.values()].sort((x, y) => y.total - x.total || x.autor.localeCompare(y.autor));
}

/** Horas entre a criação e a aprovação (null se não aprovado). Datas vêm como texto de Brasília: diferença direta. */
export function horasAteAprovar(d) {
  if (!d.data_hora_aprovacao) return null;
  const ms = Date.parse(d.data_hora_aprovacao.replace(' ', 'T')) - Date.parse(d.data_hora_criacao.replace(' ', 'T'));
  return Math.max(0, ms / 3_600_000);
}

/** "5 h" / "2,5 dias". */
export function duracao(horas) {
  if (horas === null || horas === undefined) return '—';
  if (horas < 24) return `${Math.round(horas)} h`;
  return `${(horas / 24).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} dias`;
}

function mediana(valores) {
  if (!valores.length) return null;
  const v = [...valores].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

/** Tempo até a aprovação, agrupado por `chave(d)` (tipo de documento ou professor que aprovou). */
export function tempoAteAprovar(docs, chave) {
  const mapa = new Map();
  for (const d of docs) {
    const h = horasAteAprovar(d);
    if (h === null) continue;
    const k = chave(d);
    if (!mapa.has(k)) mapa.set(k, []);
    mapa.get(k).push(h);
  }
  return [...mapa.entries()]
    .map(([grupo, hs]) => ({ grupo, aprovados: hs.length, media: hs.reduce((t, h) => t + h, 0) / hs.length, mediana: mediana(hs), maximo: Math.max(...hs) }))
    .sort((x, y) => y.aprovados - x.aprovados);
}

export const porTipoDocumento = (d) => NOME_DOCUMENTO[d.documento];
export const porAprovador = (d) => d.aprovado_por || '—';

/** Anamneses por tipo de formulário, com a contagem de cada situação (inclui INATIVO). */
export function anamnesesPorTipo(docs) {
  const mapa = new Map();
  for (const d of docs.filter((x) => x.documento === 'ANAMNESE')) {
    const nome = rotulo(TIPO_FORMULARIO, d.tipo_formulario);
    if (!mapa.has(nome)) mapa.set(nome, { tipo: nome, total: 0, RASCUNHO: 0, AGUARDANDO_APROVACAO: 0, APROVADO: 0, INATIVO: 0 });
    const l = mapa.get(nome);
    l.total += 1;
    l[d.situacao] = (l[d.situacao] || 0) + 1;
  }
  return [...mapa.values()].sort((x, y) => y.total - x.total);
}
