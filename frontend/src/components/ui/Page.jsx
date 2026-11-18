import { Link } from 'react-router';
import { cn } from '../../lib/cn';

/** Área de conteúdo de uma tela: alinhada à esquerda, com as mesmas margens da trilha (Fase 12.12). */
export function Page({ largura = 'normal', className, children }) {
  return (
    <div className={cn('w-full px-4 pb-8 pt-4 sm:px-6 lg:px-8', largura === 'larga' ? 'max-w-[1600px]' : 'max-w-6xl', className)}>
      {children}
    </div>
  );
}

/**
 * Título da tela + ações. No celular as ações descem para baixo do título.
 * <PageHeader titulo="Pacientes" descricao="…" voltar="/pacientes" acoes={<Button>Novo</Button>} />
 */
export function PageHeader({ titulo, descricao, acoes, voltar, className }) {
  return (
    <div className={cn('mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {voltar && (
          <Link to={voltar} className="mb-1 inline-flex min-h-11 items-center gap-1 text-sm text-texto-suave hover:text-texto">
            <span aria-hidden="true">←</span> Voltar
          </Link>
        )}
        <h1 className="text-2xl font-semibold leading-tight tracking-tight">{titulo}</h1>
        {descricao && <p className="mt-1 text-texto-suave">{descricao}</p>}
      </div>
      {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
    </div>
  );
}
