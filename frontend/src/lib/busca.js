// Busca na própria lista (cadastros pequenos: clínicas, exames, grupos…), sem acento e sem maiúsculas.

const normalizar = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** filtrarPorTexto(lista, 'voz', (c) => [c.clinica]) → só os itens em que algum campo contém o termo. */
export function filtrarPorTexto(lista, termo, campos) {
  const t = normalizar(termo).trim();
  if (!t) return lista;
  return lista.filter((item) => campos(item).some((v) => normalizar(v).includes(t)));
}
