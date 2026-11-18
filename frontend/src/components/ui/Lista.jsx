import { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { Button } from './Button';
import { Input } from './Field';

// Padrão visual de listas (HARNESS): barra de filtros → resumo → tabela (computador) ou cartões (celular) → paginação.

/**
 * Barra de filtros padrão (Fase 12.13): um cartão do tamanho do conteúdo.
 * Esquerda: busca + filtros (children) + "Limpar filtros". Direita: resumo ("8 clínicas") + Lista/Cartões.
 * <BarraFiltros busca={…} onBusca={…} placeholder="…" temFiltro onLimpar resumo="8 clínicas" visao={visao} onVisao={setVisao}>…</BarraFiltros>
 */
export function BarraFiltros({ busca, onBusca, placeholder = 'Buscar…', temFiltro, onLimpar, resumo, visao, onVisao, children }) {
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl border border-borda bg-superficie p-3 shadow-cartao lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {onBusca && (
          <div className="relative min-w-0 sm:min-w-[16rem] sm:flex-1">
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-suave" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <Input
              type="search"
              value={busca}
              onChange={(e) => onBusca(e.target.value)}
              placeholder={placeholder}
              aria-label={placeholder}
              className="h-10 pl-9"
            />
          </div>
        )}
        {children}
        {temFiltro && (
          <Button variante="fantasma" tamanho="sm" onClick={onLimpar} className="self-start sm:self-auto">
            Limpar filtros
          </Button>
        )}
      </div>
      {(resumo !== undefined || onVisao) && (
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          {resumo !== undefined && <span className="whitespace-nowrap text-sm text-texto-suave" aria-live="polite">{resumo}</span>}
          {onVisao && <AlternarVisao visao={visao} onMudar={onVisao} />}
        </div>
      )}
    </div>
  );
}

/** "8 clínicas" / "1 clínica" / "Buscando…" para o resumo da barra. */
export function textoResumo(total, singular, plural, carregando = false) {
  if (carregando && total === undefined) return 'Buscando…';
  if (total === undefined || total === null) return '';
  return `${total} ${total === 1 ? singular : plural}`;
}

/**
 * Registros em Lista (tabela no computador; cartões no celular) ou Cartões (sempre), conforme `visao`.
 * Mesmas props de Tabela + Cartoes: colunas, linhas, chave, onLinha, render (cartão), acoes (rodapé do cartão).
 */
export function VisaoRegistros({ visao = 'lista', colunas, linhas, chave, onLinha, render, acoes }) {
  return (
    <>
      <div className={visao === 'lista' ? 'hidden md:block' : 'hidden'}>
        <Tabela colunas={colunas} linhas={linhas} chave={chave} onLinha={onLinha} />
      </div>
      <div className={visao === 'lista' ? 'md:hidden' : ''}>
        <Cartoes linhas={linhas} chave={chave} onLinha={onLinha} render={render} acoes={acoes} />
      </div>
    </>
  );
}

/** "12 pacientes encontrados" + ações à direita (ex.: alternar visão). */
export function ResumoLista({ total, singular, plural, carregando, children }) {
  let texto = '';
  if (carregando && total === undefined) texto = 'Buscando…';
  else if (total !== undefined) texto = `${total} ${total === 1 ? singular : plural}`;
  return (
    <div className="mb-2 flex min-h-9 items-center justify-between gap-2 text-sm text-texto-suave">
      <span aria-live="polite">{texto}</span>
      {children}
    </div>
  );
}

/** Lista/Cartões no computador, lembrado no navegador. No celular são sempre cartões. */
export function useVisaoLista(chave) {
  const nome = `app-fono:visao:${chave}`;
  const [visao, setVisao] = useState(() => {
    try {
      return localStorage.getItem(nome) || 'lista';
    } catch {
      return 'lista';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(nome, visao);
    } catch {
      // sem armazenamento: vale até recarregar
    }
  }, [nome, visao]);
  return [visao, setVisao];
}

export function AlternarVisao({ visao, onMudar }) {
  const botao = (valor, rotulo) => (
    <button
      type="button"
      onClick={() => onMudar(valor)}
      aria-pressed={visao === valor}
      className={cn('h-8 rounded-md px-3 text-sm transition-colors', visao === valor ? 'bg-primaria font-medium text-primaria-texto shadow-cartao' : 'text-texto-suave hover:text-texto')}
    >
      {rotulo}
    </button>
  );
  return (
    <div className="hidden shrink-0 rounded-lg border border-borda bg-superficie-2 p-0.5 md:inline-flex" role="group" aria-label="Visão">
      {botao('lista', 'Lista')}
      {botao('cartoes', 'Cartões')}
    </div>
  );
}

/**
 * Tabela densa: linhas alternadas, linha inteira clicável.
 * colunas: [{ titulo, render: (linha) => node, className?, direita? }]
 */
export function Tabela({ colunas, linhas, chave, onLinha }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-borda/80 bg-superficie shadow-cartao">
      <table className="w-full text-left text-[15px]">
        <thead className="border-b border-borda bg-superficie-2/70 text-xs uppercase tracking-wide text-texto-suave">
          <tr>
            {colunas.map((c) => (
              <th key={c.titulo} scope="col" className={cn('px-4 py-3 font-semibold', c.direita && 'text-right', c.className)}>{c.titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr
              key={linha[chave]}
              onClick={onLinha ? () => onLinha(linha) : undefined}
              onKeyDown={onLinha ? (e) => { if (e.key === 'Enter') onLinha(linha); } : undefined}
              tabIndex={onLinha ? 0 : undefined}
              className={cn('border-b border-borda/70 transition-colors last:border-0 even:bg-superficie-2/40', onLinha && 'cursor-pointer hover:bg-primaria-suave/50 focus:bg-primaria-suave/50 focus:outline-none')}
            >
              {colunas.map((c) => (
                <td key={c.titulo} className={cn('px-4 py-3 align-middle', c.direita && 'text-right tabular-nums', c.className)}>{c.render(linha)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Cartões (celular, ou "Cartões" no computador). render(linha) devolve o conteúdo de cada cartão.
 * acoes(linha) (opcional): ícones Ver/Editar/Inativar no rodapé do cartão.
 */
export function Cartoes({ linhas, chave, onLinha, render, acoes }) {
  const estilo = 'rounded-2xl border border-borda/80 bg-superficie shadow-cartao transition-all hover:-translate-y-0.5 hover:border-primaria/40 hover:shadow-elevado';
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {linhas.map((linha) => (
        <li key={linha[chave]}>
          {acoes ? (
            <div className={cn('flex h-full flex-col', estilo)}>
              <button
                type="button"
                onClick={() => onLinha?.(linha)}
                className="flex-1 rounded-t-2xl p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primaria"
              >
                {render(linha)}
              </button>
              <div className="flex justify-end border-t border-borda/70 px-2 py-1">{acoes(linha)}</div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onLinha?.(linha)}
              className={cn('w-full p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primaria', estilo)}
            >
              {render(linha)}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Anterior/Próxima com "Página X de Y". */
export function Paginacao({ meta, onPagina }) {
  if (!meta || meta.paginas <= 1) return null;
  return (
    <nav aria-label="Paginação" className="mt-3 flex items-center justify-between gap-2 text-sm text-texto-suave">
      <Button variante="secundaria" tamanho="sm" disabled={meta.pagina <= 1} onClick={() => onPagina(meta.pagina - 1)}>Anterior</Button>
      <span className="tabular-nums">Página {meta.pagina} de {meta.paginas}</span>
      <Button variante="secundaria" tamanho="sm" disabled={meta.pagina >= meta.paginas} onClick={() => onPagina(meta.pagina + 1)}>Próxima</Button>
    </nav>
  );
}
