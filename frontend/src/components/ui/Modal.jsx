import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';

const LARGURAS = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' };
const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Janela no centro da tela, com o fundo translúcido e desfocado (efeito lightbox), no celular e no computador.
 * <Modal aberto={…} onFechar={…} titulo="…" rodape={<Button>Salvar</Button>}>…</Modal>
 * Esc, clique fora e o X fecham. O foco fica dentro enquanto aberto e volta ao lugar ao fechar.
 */
// Janelas abertas, da mais antiga para a de cima: Esc e Tab valem só para a de cima (janela de escolha sobre formulário).
const pilha = [];
// Trava a rolagem da página só enquanto houver janela aberta. Contar pela pilha (e não guardar/restaurar o valor
// anterior) evita a página ficar travada quando duas janelas fecham juntas em ordem trocada.
function atualizarRolagem() {
  document.body.classList.toggle('overflow-hidden', pilha.length > 0);
}

export function Modal({ aberto, onFechar, titulo, descricao, tamanho = 'md', rodape, children }) {
  const caixa = useRef(null);
  const idTitulo = useId();
  // Ref: o efeito não reinicia (e não rouba o foco) quando a tela recria a função a cada render.
  const fechar = useRef(onFechar);
  fechar.current = onFechar;

  useEffect(() => {
    if (!aberto) return undefined;
    const minha = {};
    pilha.push(minha);
    atualizarRolagem();
    const anterior = document.activeElement;
    // Foco no primeiro campo do conteúdo (não no X do cabeçalho).
    const primeiro = caixa.current?.querySelector(`[data-corpo] :is(${FOCAVEIS})`) || caixa.current?.querySelector(FOCAVEIS);
    (primeiro || caixa.current)?.focus();

    function teclado(e) {
      if (pilha[pilha.length - 1] !== minha) return;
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
      pilha.splice(pilha.indexOf(minha), 1);
      atualizarRolagem();
      anterior?.focus?.();
    };
  }, [aberto]);

  if (!aberto) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 animate-aparecer bg-black/45 backdrop-blur-[3px]" onClick={onFechar} aria-hidden="true" />
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[90dvh] w-full animate-surgir flex-col overflow-hidden rounded-2xl border border-borda/60 bg-superficie shadow-flutuante outline-none',
          LARGURAS[tamanho],
        )}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-borda px-5 py-4">
          <div className="min-w-0">
            <h2 id={idTitulo} className="text-lg font-semibold">{titulo}</h2>
            {descricao && <p className="mt-0.5 text-sm text-texto-suave">{descricao}</p>}
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="-mr-2 -mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-texto-suave transition-colors hover:bg-superficie-2 hover:text-texto"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div data-corpo className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {rodape && (
          <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-borda bg-superficie-2/50 px-5 py-3.5 sm:flex-row sm:justify-end">
            {rodape}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
