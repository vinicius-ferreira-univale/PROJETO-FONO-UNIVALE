import { cn } from '../../lib/cn';
import { Input } from './Field';
import { Icone } from './Icone';

/**
 * Abas em destaque (Fase 12.14): botões grandes, a aba ativa em azul cheio.
 * <Abas abas={[{ id, rotulo, icone? }]} ativa="id" onMudar={(id) => …} rotulo="Relatório" />
 */
export function Abas({ abas, ativa, onMudar, rotulo }) {
  return (
    <div role="tablist" aria-label={rotulo} className="mb-4 grid grid-cols-2 gap-2 sm:inline-flex sm:grid-cols-none">
      {abas.map((a) => {
        const ligada = a.id === ativa;
        return (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={ligada}
            onClick={() => onMudar(a.id)}
            className={cn(
              'inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-[15px] font-semibold transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria focus-visible:ring-offset-2 focus-visible:ring-offset-fundo',
              ligada
                ? 'border-primaria bg-primaria text-primaria-texto shadow-elevado'
                : 'border-borda bg-superficie text-texto shadow-cartao hover:border-primaria hover:text-primaria',
            )}
          >
            {a.icone && <Icone nome={a.icone} className="h-5 w-5" />}
            {a.rotulo}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Período "De / Até" para dentro da BarraFiltros: duas datas do mesmo tamanho, à direita da busca.
 * <FiltroPeriodo inicio="2026-07-01" fim="2026-12-31" onMudar={(chave, valor) => …} />  (chave = 'inicio' | 'fim')
 */
export function FiltroPeriodo({ inicio, fim, onMudar }) {
  const data = (chave, rotuloCampo, valor) => (
    <label className="flex items-center gap-2 text-sm text-texto-suave">
      <span className="w-7 shrink-0 sm:w-auto">{rotuloCampo}</span>
      <Input type="date" value={valor} onChange={(e) => onMudar(chave, e.target.value)} aria-label={rotuloCampo} className="h-10 w-full sm:w-40" />
    </label>
  );
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      {data('inicio', 'De', inicio)}
      {data('fim', 'Até', fim)}
    </div>
  );
}
