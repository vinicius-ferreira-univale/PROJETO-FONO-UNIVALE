import { cn } from '../../lib/cn';
import { SITUACAO_DOCUMENTO } from '../../lib/dominio';

const TONS = {
  neutro: 'bg-superficie-2 text-texto-suave',
  primaria: 'bg-primaria-suave text-primaria',
  sucesso: 'bg-sucesso-suave text-sucesso',
  alerta: 'bg-alerta-suave text-alerta',
  perigo: 'bg-perigo-suave text-perigo',
  info: 'bg-info-suave text-info',
  destaque: 'bg-destaque-suave text-destaque',
};

/** Etiqueta curta de estado. <Badge tom="sucesso">Ativo</Badge> */
export function Badge({ tom = 'neutro', className, children }) {
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide', TONS[tom], className)}>
      {children}
    </span>
  );
}

/** Situação de documento clínico (evolução, PTD, PTG, anamnese) — sempre por aqui. */
export function BadgeSituacao({ situacao, className }) {
  const info = SITUACAO_DOCUMENTO[situacao] || { rotulo: situacao, tom: 'neutro' };
  return (
    <Badge tom={info.tom} className={className}>
      {info.rotulo}
    </Badge>
  );
}
