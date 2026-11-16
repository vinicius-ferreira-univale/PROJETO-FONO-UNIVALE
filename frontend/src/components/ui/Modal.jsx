import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';

const LARGURAS = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' };
const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Janela sobre a tela. No celular abre de baixo (folha); no computador, centralizada.
 * <Modal aberto={…} onFechar={…} titulo="…" rodape={<Button>Salvar</Button>}>…</Modal>
 * Esc, clique fora e o X fecham. O foco fica dentro enquanto aberto e volta ao lugar ao fechar.
 */
export function Modal({ aberto, onFechar, titulo, descricao, tamanho = 'md', rodape, children }) {
  const caixa = useRef(null);
  const idTitulo = useId();
  // Ref: o efeito não reinicia (e não rouba o foco) quando a tela recria a função a cada render.
  const fechar = useRef(onFechar);
  fechar.current = onFechar;

  useEffect(() => {
    if (!aberto) return undefined;
    const anterior = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Foco no primeiro campo do conteúdo (não no X do cabeçalho).
    const primeiro = caixa.current?.querySelector(`[data-corpo] :is(${FOCAVEIS})`) || caixa.current?.querySelector(FOCAVEIS);
    (primeiro || caixa.current)?.focus();

    function teclado(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        fechar.current?.();
      }
      if (e.key === 'Tab' && caixa.current) {
        const itens = [...caixa.current.querySelectorAll(FOCAVEIS)];
        if (!itens.length) return;
        const [ini, fim] = [itens[0], itens[itens.length - 1]];
        if (e.shiftKey && document.activeElement === ini) { e.preventDefault(); fim.focus(); }
        else if (!e.shiftKey && document.activeElement === fim) { e.preventDefault(); ini.focus(); }
      }
    }
    document.addEventListener('keydown', teclado);
    return () => {
      document.removeEventListener('keydown', teclado);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, [aberto]);

  if (!aberto) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-aparecer bg-black/50" onClick={onFechar} aria-hidden="true" />
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92dvh] w-full animate-entrar-baixo flex-col rounded-t-2xl bg-superficie shadow-xl outline-none',
          'sm:rounded-2xl',
          LARGURAS[tamanho],
        )}
      >
        <header className="flex items-start justify-between gap-3 border-b border-borda px-4 py-3">
          <div className="min-w-0">
            <h2 id={idTitulo} className="text-lg font-semibold">{titulo}</h2>
            {descricao && <p className="mt-0.5 text-sm text-texto-suave">{descricao}</p>}
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-texto-suave hover:bg-superficie-2"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div data-corpo className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {rodape && (
          <footer className="flex flex-col-reverse gap-2 border-t border-borda px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end">
            {rodape}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
