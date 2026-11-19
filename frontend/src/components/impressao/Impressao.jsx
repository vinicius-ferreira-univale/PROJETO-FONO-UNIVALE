import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { RotaProtegida } from '../../features/auth/RotaProtegida';
import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';

// Impressões no layout dos modelos oficiais (RNF09, docs/legado/formularios/).
// Na tela: folha A4 branca sobre fundo cinza, com barra "Voltar / Imprimir". No papel: só a folha.

/** Rotas /imprimir/*: exigem login, sem o menu do sistema. */
export function LayoutImpressao() {
  const navegar = useNavigate();
  return (
    <RotaProtegida>
      <div className="min-h-tela bg-superficie-2 print:min-h-0 print:bg-papel">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-borda bg-superficie px-4 py-2 pt-seguro-topo print:hidden">
          <Button variante="fantasma" onClick={() => navegar(-1)}>Voltar</Button>
          <p className="hidden text-sm text-texto-suave sm:block">Confira a folha e use "Imprimir" (ou salve como PDF).</p>
          <BotaoImprimir />
        </div>
        <div className="overflow-x-auto p-4 print:overflow-visible print:p-0">
          <Outlet />
        </div>
      </div>
    </RotaProtegida>
  );
}

export function BotaoImprimir({ className }) {
  return <Button onClick={() => window.print()} className={className}>Imprimir</Button>;
}

/**
 * Folha A4. orientacao="paisagem" para PTD e PTG.
 * Várias <Folha> seguidas quebram página entre si.
 */
export function Folha({ orientacao = 'retrato', className, children }) {
  const paisagem = orientacao === 'paisagem';
  return (
    <section
      data-folha={orientacao}
      className={cn(
        'mx-auto mb-4 bg-papel p-[10mm] text-[12px] leading-snug text-tinta shadow-lg',
        paisagem ? 'w-a4-paisagem min-h-a4-paisagem [page:paisagem]' : 'w-a4 min-h-a4',
        'print:mb-0 print:min-h-0 print:w-auto print:p-0 print:shadow-none print:break-after-page print:last:break-after-auto',
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Logo opcional: os arquivos ficam em frontend/public/impressao/ (o dono coloca); sem arquivo, o espaço some. */
function Logo({ arquivo, alt, className }) {
  const [falhou, setFalhou] = useState(false);
  if (falhou) return <span className={className} />;
  return <img src={`/impressao/${arquivo}`} alt={alt} className={cn('object-contain', className)} onError={() => setFalhou(true)} />;
}

/** "FONOAUDIOLOGIA" nas três cores do modelo oficial. */
function NomeFono() {
  return (
    <>
      <span className="text-marca-escuro">FONO</span><span className="text-marca-azul">AUDIO</span><span className="text-marca-claro">LOGIA</span>
    </>
  );
}

/**
 * Cabeçalho dos modelos: logo da Fono à esquerda; no centro "CLÍNICA DE FONOAUDIOLOGIA" (folha de evolução)
 * ou "FONOAUDIOLOGIA" + subtítulo (PTD/PTG); logo da UNIVALE à direita quando `univale`.
 */
export function CabecalhoClinica({ subtitulo, clinica = false, univale = false }) {
  return (
    <header className="mb-4 grid grid-cols-[30mm_1fr_30mm] items-center gap-2">
      <Logo arquivo="logo-fono.png" alt="Fonoaudiologia UNIVALE" className="h-[18mm] w-[30mm]" />
      <div className="text-center">
        <p className="text-[20px] font-light leading-tight">
          {clinica && <span className="block text-marca-escuro">CLÍNICA DE</span>}
          <NomeFono />
        </p>
        {subtitulo && <p className="mt-1 text-[13px] font-bold uppercase">{subtitulo}</p>}
      </div>
      {univale ? <Logo arquivo="logo-univale.png" alt="UNIVALE" className="h-[14mm] w-[30mm]" /> : <span />}
    </header>
  );
}

/** "Rótulo: valor" com o valor sublinhado, como as linhas dos formulários em papel. */
export function CampoLinha({ rotulo, valor, className }) {
  return (
    <p className={cn('flex min-w-0 items-end gap-1', className)}>
      <span className="shrink-0 font-bold">{rotulo}:</span>
      <span className="min-h-[1.4em] min-w-0 flex-1 truncate border-b border-tinta px-1">{valor || ''}</span>
    </p>
  );
}

/** Rodapé de assinaturas do PTD/PTG: aluno à esquerda, professor supervisor à direita. */
export function Assinaturas({ aluno, supervisor }) {
  const bloco = (linha1, linha2) => (
    <div className="flex flex-col gap-1">
      <span className="mb-1 block h-[12mm] border-b border-tinta" />
      <span>{linha1}</span>
      <span>{linha2}</span>
    </div>
  );
  return (
    <footer className="mt-[14mm] grid grid-cols-2 gap-[20mm] break-inside-avoid">
      {bloco(`Aluno(a): ${aluno || ''}`, 'Estagiário(a)')}
      {bloco(`Fga. ${supervisor || ''}`, 'Professor/Supervisor')}
    </footer>
  );
}
