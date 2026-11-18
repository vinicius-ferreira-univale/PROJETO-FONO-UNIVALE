import { Children, cloneElement, isValidElement, useId } from 'react';
import { cn } from '../../lib/cn';

// Celular: 16 px nos campos (com menos, o iPhone dá zoom ao tocar no campo); a partir de sm, 15 px como o resto.
const BASE_CAMPO = cn(
  'w-full rounded-xl border bg-superficie px-3.5 text-base sm:text-[15px] text-texto placeholder:text-texto-suave/70 transition-shadow',
  'focus:outline-none focus:ring-2 focus:ring-primaria/40 focus:border-primaria',
  'disabled:cursor-not-allowed disabled:bg-superficie-2 disabled:opacity-70',
);

const borda = (invalido) => (invalido ? 'border-perigo focus:ring-perigo/30 focus:border-perigo' : 'border-borda');

/**
 * Rótulo + campo + ajuda + erro. Liga o rótulo e as mensagens ao campo filho automaticamente.
 * <Field rotulo="Nome" erro={erros.nome} obrigatorio><Input value=… /></Field>
 */
export function Field({ rotulo, ajuda, erro, obrigatorio, className, children }) {
  const id = useId();
  const idAjuda = ajuda ? `${id}-ajuda` : undefined;
  const idErro = erro ? `${id}-erro` : undefined;
  const filho = Children.only(children);
  const campo = isValidElement(filho)
    ? cloneElement(filho, {
        id: filho.props.id || id,
        invalido: Boolean(erro) || filho.props.invalido,
        'aria-describedby': [idErro, idAjuda].filter(Boolean).join(' ') || undefined,
        required: obrigatorio || filho.props.required,
      })
    : filho;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {rotulo && (
        <label htmlFor={campo.props?.id || id} className="text-sm font-medium text-texto">
          {rotulo}
          {obrigatorio && <span className="ml-0.5 text-perigo" aria-hidden="true">*</span>}
        </label>
      )}
      {campo}
      {erro ? (
        <p id={idErro} className="text-sm text-perigo">{erro}</p>
      ) : (
        ajuda && <p id={idAjuda} className="text-sm text-texto-suave">{ajuda}</p>
      )}
    </div>
  );
}

export function Input({ invalido, className, ...props }) {
  return <input aria-invalid={invalido || undefined} className={cn(BASE_CAMPO, 'h-11', borda(invalido), className)} {...props} />;
}

export function Textarea({ invalido, className, rows = 4, ...props }) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalido || undefined}
      className={cn(BASE_CAMPO, 'py-2.5 leading-relaxed', borda(invalido), className)}
      {...props}
    />
  );
}

/**
 * <Select opcoes={[{ valor, rotulo }]} vazio="Selecione…" />  (ou children com <option>)
 */
export function Select({ invalido, opcoes, vazio, className, children, ...props }) {
  return (
    <select aria-invalid={invalido || undefined} className={cn(BASE_CAMPO, 'h-11 pr-8', borda(invalido), className)} {...props}>
      {vazio !== undefined && <option value="">{vazio}</option>}
      {opcoes
        ? opcoes.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))
        : children}
    </select>
  );
}

/** Caixa de seleção com rótulo ao lado. */
export function Checkbox({ rotulo, className, ...props }) {
  return (
    <label className={cn('inline-flex min-h-11 cursor-pointer items-center gap-2 text-[15px]', className)}>
      <input type="checkbox" className="h-5 w-5 rounded border-borda accent-[rgb(var(--cor-primaria))]" {...props} />
      {rotulo}
    </label>
  );
}
