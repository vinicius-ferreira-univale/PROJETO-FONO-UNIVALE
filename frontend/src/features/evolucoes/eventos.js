// Outras partes da tela (ex.: resultado do PTD, RF29) mandam texto para o editor da evolução sem depender dele.
const EVENTO = 'app-fono:inserir-evolucao';

export function inserirNaEvolucao(texto) {
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: texto }));
}

export function aoInserirNaEvolucao(funcao) {
  const ouvinte = (e) => funcao(e.detail);
  window.addEventListener(EVENTO, ouvinte);
  return () => window.removeEventListener(EVENTO, ouvinte);
}
