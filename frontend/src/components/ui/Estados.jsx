import { cn } from '../../lib/cn';
import { Spinner } from './Button';

/** Carregando dados. */
export function LoadingState({ texto = 'Carregando…', className }) {
  return (
    <div role="status" className={cn('flex items-center justify-center gap-2 py-10 text-texto-suave', className)}>
      <Spinner className="h-5 w-5" />
      <span>{texto}</span>
    </div>
  );
}

/** Lista ou busca sem resultado. Sempre diga o que fazer em seguida (acao). */
export function EmptyState({ titulo, descricao, acao, className }) {
  return (
    <div className={cn('flex flex-col items-center gap-2 px-4 py-10 text-center', className)}>
      <p className="font-medium text-texto">{titulo}</p>
      {descricao && <p className="max-w-sm text-sm text-texto-suave">{descricao}</p>}
      {acao && <div className="mt-2">{acao}</div>}
    </div>
  );
}

const TONS_ALERTA = {
  info: 'border-info/30 bg-info-suave text-info',
  sucesso: 'border-sucesso/30 bg-sucesso-suave text-sucesso',
  alerta: 'border-alerta/30 bg-alerta-suave text-alerta',
  perigo: 'border-perigo/30 bg-perigo-suave text-perigo',
};

/** Aviso dentro da tela. <Alert tom="alerta" titulo="2 faltas não justificadas">…</Alert> */
export function Alert({ tom = 'info', titulo, className, children }) {
  return (
    <div role={tom === 'perigo' ? 'alert' : 'status'} className={cn('rounded-lg border px-4 py-3 text-sm', TONS_ALERTA[tom], className)}>
      {titulo && <p className="font-semibold">{titulo}</p>}
      {children && <div className={cn(titulo && 'mt-0.5', 'text-texto')}>{children}</div>}
    </div>
  );
}
