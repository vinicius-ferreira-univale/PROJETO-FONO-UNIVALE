// Escolha de colunas dos relatórios (13.8): quem usa marca as colunas e a tabela (tela e folha) se monta com elas.
// Cada coluna é identificada por "<nº da seção>:<título>". Colunas com `extra: true` no catálogo começam desmarcadas.
// A escolha vai na URL (?colunas=…) para a impressão sair igual e fica guardada no navegador por relatório.

const SEP = '|';

export const chaveColuna = (indiceSecao, coluna) => `${indiceSecao}:${coluna.titulo}`;

/** Colunas marcadas de início (as que não são `extra`). */
export function colunasPadrao(secoes) {
  return secoes.flatMap((s, i) => s.colunas.filter((c) => !c.extra).map((c) => chaveColuna(i, c)));
}

/** Todas as colunas disponíveis. */
export function todasColunas(secoes) {
  return secoes.flatMap((s, i) => s.colunas.map((c) => chaveColuna(i, c)));
}

/** Texto da URL → lista de chaves (null = usar o padrão). */
export function lerColunas(texto) {
  if (!texto) return null;
  return texto.split(SEP).filter(Boolean);
}

export const escreverColunas = (lista) => lista.join(SEP);

/**
 * Colunas visíveis de uma seção, na ordem do catálogo. Se a seção ficou sem nenhuma marcada,
 * mostra a primeira (tabela sem coluna não faz sentido).
 */
export function colunasVisiveis(secao, indiceSecao, escolhidas) {
  if (!escolhidas) return secao.colunas.filter((c) => !c.extra);
  const marcadas = new Set(escolhidas);
  const visiveis = secao.colunas.filter((c) => marcadas.has(chaveColuna(indiceSecao, c)));
  return visiveis.length ? visiveis : secao.colunas.slice(0, 1);
}

const chaveNavegador = (idRelatorio) => `app-fono:relatorio-colunas:${idRelatorio}`;

export function lembrarColunas(idRelatorio, texto) {
  try {
    if (texto) localStorage.setItem(chaveNavegador(idRelatorio), texto);
    else localStorage.removeItem(chaveNavegador(idRelatorio));
  } catch { /* sem armazenamento: vale só nesta tela */ }
}

export function colunasLembradas(idRelatorio) {
  try { return localStorage.getItem(chaveNavegador(idRelatorio)) || ''; } catch { return ''; }
}
