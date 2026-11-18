import { cn } from '../../lib/cn';

/** Cartão: bloco de conteúdo com borda. Use CardHeader + CardBody, ou só children. */
export function Card({ className, children, ...props }) {
  return (
    <section className={cn('rounded-2xl border border-borda/80 bg-superficie shadow-cartao', className)} {...props}>
      {children}
    </section>
  );
}

export function CardHeader({ titulo, descricao, acoes, className }) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-borda/80 px-5 py-4', className)}>
      <div className="min-w-0">
        <h2 className="text-base font-semibold">{titulo}</h2>
        {descricao && <p className="mt-0.5 text-sm text-texto-suave">{descricao}</p>}
      </div>
      {acoes && <div className="flex shrink-0 items-center gap-2">{acoes}</div>}
    </header>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>;
}
