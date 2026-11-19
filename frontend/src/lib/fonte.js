import { useCallback, useState } from 'react';

// Tamanho da letra (13.11): A− / A+ no cabeçalho. Só a letra muda (tailwind.config.js multiplica todo tamanho de
// letra por --escala-fonte); não é zoom. A escolha fica neste navegador e é aplicada antes de desenhar (index.html).
const CHAVE = 'app-fono:fonte';

// Classes escritas por inteiro para o Tailwind gerar (o index.html usa os mesmos nomes).
export const NIVEIS = [
  { classe: '[--escala-fonte:1]', rotulo: '100%' },
  { classe: '[--escala-fonte:1.125]', rotulo: '112%' },
  { classe: '[--escala-fonte:1.25]', rotulo: '125%' },
  { classe: '[--escala-fonte:1.375]', rotulo: '137%' },
  { classe: '[--escala-fonte:1.5]', rotulo: '150%' },
];

function nivelAtual() {
  const i = NIVEIS.findIndex((n) => document.documentElement.classList.contains(n.classe));
  return i < 0 ? 0 : i;
}

function aplicar(indice) {
  const raiz = document.documentElement.classList;
  NIVEIS.forEach((n) => raiz.remove(n.classe));
  raiz.add(NIVEIS[indice].classe);
  try { localStorage.setItem(CHAVE, String(indice)); } catch { /* sem armazenamento: vale até recarregar */ }
}

export function useTamanhoFonte() {
  const [nivel, setNivel] = useState(nivelAtual);
  const mudar = useCallback((passo) => {
    const novo = Math.min(NIVEIS.length - 1, Math.max(0, nivelAtual() + passo));
    aplicar(novo);
    setNivel(novo);
  }, []);
  return {
    nivel,
    rotulo: NIVEIS[nivel].rotulo,
    podeAumentar: nivel < NIVEIS.length - 1,
    podeDiminuir: nivel > 0,
    aumentar: () => mudar(1),
    diminuir: () => mudar(-1),
    normal: () => mudar(-NIVEIS.length),
  };
}
