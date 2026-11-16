import { Textarea } from './Field';

/**
 * Textarea de lista numerada (colunas do PTD/PTG): Enter numa linha "2. …" cria "3. ".
 * Enter numa linha só com o número ("3. ") encerra a lista. Shift+Enter quebra a linha sem número.
 */
export function TextoNumerado({ value, onChange, ...props }) {
  function teclado(e) {
    if (e.key !== 'Enter' || e.shiftKey) return;
    const el = e.currentTarget;
    const { selectionStart: inicio, selectionEnd: fim } = el;
    const antes = value.slice(0, inicio);
    const linha = antes.slice(antes.lastIndexOf('\n') + 1);
    const numero = linha.match(/^(\d+)\.\s?(.*)$/);
    if (!numero) return;
    e.preventDefault();
    let novo;
    let cursor;
    if (!numero[2].trim()) {
      // Item vazio: tira o número e encerra a lista.
      const semNumero = antes.slice(0, antes.length - linha.length);
      novo = semNumero + value.slice(fim);
      cursor = semNumero.length;
    } else {
      const proximo = `\n${Number(numero[1]) + 1}. `;
      novo = antes + proximo + value.slice(fim);
      cursor = inicio + proximo.length;
    }
    onChange({ target: { value: novo } });
    requestAnimationFrame(() => el.setSelectionRange(cursor, cursor));
  }

  return (
    <Textarea
      value={value}
      onChange={onChange}
      onKeyDown={teclado}
      onFocus={(e) => { if (!value && !props.readOnly) onChange({ target: { value: '1. ' } }); props.onFocus?.(e); }}
      {...props}
    />
  );
}
