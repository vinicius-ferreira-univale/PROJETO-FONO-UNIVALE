// Esquemas das anamneses: os mesmos arquivos JSON que o backend usa para validar (formularios/ na raiz).
import versoes from '../../../../formularios/versoes.json';

const arquivos = import.meta.glob('../../../../formularios/esquemas/*/*.json', { eager: true, import: 'default' });
const porChave = Object.fromEntries(Object.values(arquivos).map((e) => [`${e.tipo}@${e.versao}`, e]));

/** Esquema de um tipo numa versão (a anamnese antiga usa a versão em que foi preenchida). */
export function obterEsquema(tipo, versao) {
  return porChave[`${tipo}@${versao}`] || null;
}

/** Tipos com formulário publicado (versão atual definida em versoes.json). */
export function tiposDisponiveis() {
  return Object.entries(versoes).filter(([, v]) => v && porChave).map(([tipo, versao]) => ({ tipo, versao }))
    .filter(({ tipo, versao }) => porChave[`${tipo}@${versao}`]);
}

export function versaoAtual(tipo) {
  return versoes[tipo] || null;
}
