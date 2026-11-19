import { createContext, useContext, useEffect, useState } from 'react';
import { Outlet, useNavigate, useSearchParams } from 'react-router';
import { RotaProtegida } from '../../features/auth/RotaProtegida';
import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';

// Impressões no layout dos modelos oficiais (RNF09, docs/legado/formularios/).
// Na tela: folha A4 branca sobre fundo cinza, com barra "Voltar / Imprimir". No papel: só a folha.

// Orientação escolhida na barra (?orientacao=retrato|paisagem). Sem escolha, cada folha usa a do seu modelo.
const Orientacao = createContext(null);
const ORIENTACOES = ['retrato', 'paisagem'];

/** Em pé / deitada: vale para todas as folhas da página; a janela de impressão segue a folha. */
function EscolherOrientacao({ atual, onMudar }) {
  const botao = (valor, texto, curto) => (
    <button
      type="button"
      role="radio"
      aria-checked={atual === valor}
      onClick={() => onMudar(valor)}
      className={cn(
        'rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors',
        atual === valor ? 'bg-primaria text-primaria-texto shadow-cartao' : 'text-texto-suave hover:text-primaria',
      )}
    >
      <span className="hidden sm:inline">{texto}</span><span className="sm:hidden">{curto}</span>
    </button>
  );
  return (
    <div className="inline-flex gap-1 rounded-xl border border-borda bg-superficie p-1" role="radiogroup" aria-label="Orientação da folha">
      {botao('retrato', 'Em pé (retrato)', 'Em pé')}
      {botao('paisagem', 'Deitada (paisagem)', 'Deitada')}
    </div>
  );
}

/** Rotas /imprimir/*: exigem login, sem o menu do sistema. */
export function LayoutImpressao() {
  const navegar = useNavigate();
  const [params, setParams] = useSearchParams();
  const escolhida = ORIENTACOES.includes(params.get('orientacao')) ? params.get('orientacao') : null;
  const [padrao, setPadrao] = useState(null); // a do modelo, informada pela primeira <Folha>
  function mudar(valor) {
    const novos = new URLSearchParams(params);
    novos.set('orientacao', valor);
    setParams(novos, { replace: true });
  }
  return (
    <RotaProtegida>
      <Orientacao.Provider value={{ escolhida, registrarPadrao: setPadrao }}>
        <div className="min-h-tela bg-superficie-2 print:min-h-0 print:bg-papel">
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-borda bg-superficie px-4 py-2 pt-seguro-topo print:hidden">
            <Button variante="fantasma" onClick={() => navegar(-1)}>Voltar</Button>
            {padrao && <EscolherOrientacao atual={escolhida || padrao} onMudar={mudar} />}
            <BotaoImprimir />
          </div>
          <div className="overflow-x-auto p-4 print:overflow-visible print:p-0">
            <Outlet />
          </div>
        </div>
      </Orientacao.Provider>
    </RotaProtegida>
  );
}

export function BotaoImprimir({ className }) {
  return <Button onClick={() => window.print()} className={className}>Imprimir</Button>;
}

/**
 * Folha A4. `orientacao` é a do modelo (PTD e PTG: "paisagem"); quem imprime pode trocar na barra (?orientacao=).
 * Várias <Folha> seguidas quebram página entre si.
 */
export function Folha({ orientacao: doModelo = 'retrato', className, children }) {
  const contexto = useContext(Orientacao);
  const registrar = contexto?.registrarPadrao;
  useEffect(() => { registrar?.((atual) => atual || doModelo); }, [registrar, doModelo]);
  const orientacao = contexto?.escolhida || doModelo;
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
