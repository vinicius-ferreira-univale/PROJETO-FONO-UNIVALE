import { useCallback, useState } from 'react';

const CHAVE = 'app-fono:tema';

function temaAtual() {
  return document.documentElement.classList.contains('dark') ? 'escuro' : 'claro';
}

/** Tema claro/escuro: troca a classe `dark` no <html> e lembra a escolha neste navegador. */
export function useTema() {
  const [tema, setTema] = useState(temaAtual);

  const alternar = useCallback(() => {
    const novo = temaAtual() === 'escuro' ? 'claro' : 'escuro';
    document.documentElement.classList.toggle('dark', novo === 'escuro');
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      // Navegador sem armazenamento: o tema vale só até recarregar.
    }
    setTema(novo);
  }, []);

  return { tema, alternar };
}
