import { useEffect, useState } from 'react';

/** Valor que só muda depois de `ms` sem alteração (ex.: busca enquanto digita). */
export function useAtrasado(valor, ms = 300) {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setAtrasado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return atrasado;
}
