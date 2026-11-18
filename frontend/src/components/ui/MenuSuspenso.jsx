import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../lib/cn';

/**
 * Menu que abre abaixo de um botão (ex.: usuário no cabeçalho). Fecha com Esc, clique fora ou ao escolher um item.
 * <MenuSuspenso gatilho={(aberto) => <span>Patrick</span>} rotulo="Menu do usuário">
 *   {(fechar) => <ItemMenu onClick={() => { fechar(); sair(); }}>Sair</ItemMenu>}
 * </MenuSuspenso>
 */
export function MenuSuspenso({ gatilho, rotulo, alinhar = 'direita', className, children }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (e) => { if (raiz.current && !raiz.current.contains(e.target)) setAberto(false); };
    const tecla = (e) => { if (e.key === 'Escape') setAberto(false); };
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  const fechar = () => setAberto(false);

  return (
    <div ref={raiz} className={cn('relative', className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={id}
        aria-label={rotulo}
        onClick={() => setAberto((v) => !v)}
        className="flex min-h-11 items-center gap-2 rounded-xl px-1.5 text-left transition-colors hover:bg-superficie-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria sm:px-2"
      >
        {gatilho(aberto)}
      </button>
      {aberto && (
        <div
          id={id}
          role="menu"
          className={cn(
            'absolute z-40 mt-2 w-64 origin-top-right animate-surgir overflow-hidden rounded-2xl border border-borda bg-superficie p-1.5 shadow-flutuante',
            alinhar === 'direita' ? 'right-0' : 'left-0',
          )}
        >
          {children(fechar)}
        </div>
      )}
    </div>
  );
}

/** Item do MenuSuspenso. Passe `como={Link}` + `to` para navegar. */
export function ItemMenu({ como: Componente = 'button', icone, perigo, className, children, ...props }) {
  return (
    <Componente
      role="menuitem"
      {...(Componente === 'button' ? { type: 'button' } : {})}
      className={cn(
        'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] transition-colors',
        perigo ? 'text-perigo hover:bg-perigo-suave' : 'text-texto hover:bg-superficie-2',
        className,
      )}
      {...props}
    >
      {icone}
      {children}
    </Componente>
  );
}
