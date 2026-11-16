import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

const ToastContexto = createContext(null);
const DURACAO = 4000;

const TONS = {
  sucesso: 'border-sucesso/40',
  erro: 'border-perigo/40',
  info: 'border-borda',
};
const ICONES = { sucesso: '✓', erro: '!', info: 'i' };
const COR_ICONE = { sucesso: 'bg-sucesso-suave text-sucesso', erro: 'bg-perigo-suave text-perigo', info: 'bg-info-suave text-info' };

/** Envolve o app (main.jsx). Mensagens curtas que somem sozinhas. */
export function ToastProvider({ children }) {
  const [itens, setItens] = useState([]);
  const seq = useRef(0);

  const remover = useCallback((id) => setItens((lista) => lista.filter((t) => t.id !== id)), []);

  const mostrar = useCallback((tom, mensagem) => {
    const id = ++seq.current;
    setItens((lista) => [...lista.slice(-2), { id, tom, mensagem }]);
    setTimeout(() => remover(id), DURACAO);
  }, [remover]);

  const api = useMemo(() => ({
    sucesso: (m) => mostrar('sucesso', m),
    erro: (m) => mostrar('erro', m),
    info: (m) => mostrar('info', m),
  }), [mostrar]);

  return (
    <ToastContexto.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-0 sm:items-end"
      >
        {itens.map((t) => (
          <div
            key={t.id}
            className={cn('pointer-events-auto flex w-full max-w-sm animate-entrar-baixo items-start gap-3 rounded-xl border bg-superficie px-4 py-3 shadow-lg', TONS[t.tom])}
          >
            <span className={cn('mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold', COR_ICONE[t.tom])} aria-hidden="true">
              {ICONES[t.tom]}
            </span>
            <p className="flex-1 text-[15px]">{t.mensagem}</p>
            <button type="button" onClick={() => remover(t.id)} aria-label="Fechar aviso" className="-m-1 p-1 text-texto-suave hover:text-texto">×</button>
          </div>
        ))}
      </div>
    </ToastContexto.Provider>
  );
}

/** const toast = useToast(); toast.sucesso('Paciente salvo.'); toast.erro(mensagemDaApi); */
export function useToast() {
  const contexto = useContext(ToastContexto);
  if (!contexto) throw new Error('useToast precisa estar dentro de <ToastProvider>.');
  return contexto;
}
