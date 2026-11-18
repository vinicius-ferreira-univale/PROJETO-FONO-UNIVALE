import { createContext, useContext, useState } from 'react';
import { cn } from '../../lib/cn';
import { Icone } from './Icone';

// Cartão retrátil (12.16): o CardHeader vira o botão de abrir/fechar; o resto do cartão some quando fechado.
const Retratil = createContext(null);

function lerAberto(chave, padrao) {
  if (!chave) return padrao;
  try {
    const v = localStorage.getItem(`app-fono:secao:${chave}`);
    return v === null ? padrao : v === '1';
  } catch {
    return padrao;
  }
}

/**
 * Cartão: bloco de conteúdo com borda. Use CardHeader + CardBody, ou só children.
 * <Card retratil chave="atendimento-equipe"> — abre/fecha pelo cabeçalho; a escolha fica guardada no navegador por `chave`.
 */
export function Card({ className, children, retratil = false, chave, abertoInicial = true, ...props }) {
  const [aberto, setAberto] = useState(() => lerAberto(chave, abertoInicial));
  function alternar() {
    setAberto((v) => {
      try { if (chave) localStorage.setItem(`app-fono:secao:${chave}`, v ? '0' : '1'); } catch { /* sem armazenamento: só nesta tela */ }
      return !v;
    });
  }
  const conteudo = (
    <section
      className={cn(
        'rounded-xl border border-borda bg-superficie shadow-cartao',
        retratil && !aberto && '[&>*:not(header)]:hidden',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
  return retratil ? <Retratil.Provider value={{ aberto, alternar }}>{conteudo}</Retratil.Provider> : conteudo;
}

export function CardHeader({ titulo, descricao, acoes, className }) {
  const retratil = useContext(Retratil);
  const textos = (
    <>
      <h2 className="text-base font-semibold">{titulo}</h2>
      {descricao && <p className="mt-0.5 text-sm text-texto-suave">{descricao}</p>}
    </>
  );
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-borda/80 px-5 py-4', retratil && !retratil.aberto && 'border-b-0', className)}>
      {retratil ? (
        <button type="button" onClick={retratil.alternar} aria-expanded={retratil.aberto} className="flex min-w-0 flex-1 items-start gap-2 text-left">
          <Icone nome="seta-baixo" className={cn('mt-0.5 h-5 w-5 shrink-0 text-texto-suave transition-transform', !retratil.aberto && '-rotate-90')} />
          <span className="min-w-0">{textos}</span>
        </button>
      ) : (
        <div className="min-w-0">{textos}</div>
      )}
      {acoes && <div className="flex shrink-0 items-center gap-2">{acoes}</div>}
    </header>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>;
}
