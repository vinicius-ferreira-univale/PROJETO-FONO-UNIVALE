import { cn } from '../../lib/cn';

const VARIANTES = {
  primaria: 'bg-primaria text-primaria-texto shadow-cartao hover:bg-primaria-forte',
  secundaria: 'border border-borda bg-superficie text-texto shadow-cartao hover:bg-superficie-2',
  fantasma: 'text-texto hover:bg-superficie-2',
  perigo: 'bg-perigo text-white hover:bg-perigo/90',
};

const TAMANHOS = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-[15px] gap-2', // 44px: alvo de toque confortável no celular
  lg: 'h-12 px-5 text-base gap-2',
  icone: 'h-11 w-11 p-0',
};

/**
 * Botão padrão.
 * <Button variante="primaria|secundaria|fantasma|perigo" tamanho="sm|md|lg|icone" carregando bloco>
 * como="a" (com href) vira link com a mesma aparência.
 */
export function Button({
  como: Componente = 'button',
  variante = 'primaria',
  tamanho = 'md',
  carregando = false,
  bloco = false,
  type = 'button',
  className,
  disabled,
  children,
  ...props
}) {
  return (
    <Componente
      {...(Componente === 'button' ? { type, disabled: disabled || carregando } : {})}
      aria-busy={carregando || undefined}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-xl font-medium transition-all active:scale-[0.98]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria focus-visible:ring-offset-2 focus-visible:ring-offset-fundo',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTES[variante],
        TAMANHOS[tamanho],
        bloco && 'w-full',
        className,
      )}
      {...props}
    >
      {carregando && <Spinner />}
      {children}
    </Componente>
  );
}

export function Spinner({ className }) {
  return (
    <svg className={cn('h-4 w-4 animate-spin', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
