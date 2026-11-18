import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { cn } from '../../lib/cn';
import { useTema } from '../../lib/tema';
import { Icone } from '../ui/Icone';
import { Modal } from '../ui/Modal';
import { MENU, itensPlanos } from './menu';

// Estrutura de todas as telas internas (Fase 12):
//  • cabeçalho de fora a fora: marca à esquerda; avisos, tema e usuário à direita;
//  • computador (lg+): menu lateral abaixo do cabeçalho · celular: barra inferior com 4 atalhos e "Mais".

/** Bolinha com número (ex.: avisos novos). Some quando é zero. */
function Contador({ valor, className }) {
  if (!valor) return null;
  return (
    <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-perigo px-1.5 text-[11px] font-semibold leading-none text-white ring-2 ring-superficie', className)}>
      {valor > 99 ? '99+' : valor}
      <span className="sr-only"> novos</span>
    </span>
  );
}

function LinkMenu({ item, compacto = false, aoClicar, contador = 0 }) {
  return (
    <NavLink
      to={item.rota}
      end={item.rota === '/'}
      onClick={aoClicar}
      className={({ isActive }) => cn(
        'transition-colors',
        compacto
          ? 'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs'
          : 'group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px]',
        isActive
          ? (compacto ? 'font-semibold text-primaria' : 'bg-primaria-suave font-semibold text-primaria')
          : 'text-texto-suave hover:text-texto',
        !compacto && !isActive && 'hover:bg-superficie-2',
      )}
    >
      <span className="relative">
        <Icone nome={item.icone} className={compacto ? 'h-6 w-6' : undefined} />
        {compacto && <Contador valor={contador} className="absolute -right-3 -top-2" />}
      </span>
      <span className={compacto ? 'leading-none' : 'flex-1'}>{item.rotulo}</span>
      {!compacto && <Contador valor={contador} />}
    </NavLink>
  );
}

function MenuCompleto({ menu, aoClicar, contadores }) {
  return (
    <nav aria-label="Menu principal" className="flex flex-col gap-0.5">
      {menu.map((item) => (item.grupo ? (
        <div key={item.grupo} className="mt-5">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-texto-suave/80">{item.grupo}</p>
          <div className="flex flex-col gap-0.5">
            {item.itens.map((sub) => <LinkMenu key={sub.rota} item={sub} aoClicar={aoClicar} contador={contadores[sub.rota]} />)}
          </div>
        </div>
      ) : (
        <LinkMenu key={item.rota} item={item} aoClicar={aoClicar} contador={contadores[item.rota]} />
      )))}
    </nav>
  );
}

function Marca({ subtitulo }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primaria to-primaria-forte text-sm font-bold text-primaria-texto shadow-elevado">
        F
      </span>
      <span className="leading-tight">
        <span className="block font-semibold tracking-tight">APP FONO</span>
        <span className="hidden text-xs text-texto-suave sm:block">{subtitulo}</span>
      </span>
    </Link>
  );
}

/** Botão redondo só com ícone, para o cabeçalho. */
const BOTAO_ICONE = 'relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-texto-suave transition-colors hover:bg-superficie-2 hover:text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria';

/**
 * contadores: { rota: número } — bolinha no item do menu (ex.: { '/notificacoes': 3 }).
 * areaUsuario: menu do usuário, no canto superior direito (nome, perfil, Minha conta, Sair).
 */
export function AppLayout({ menu = MENU, areaUsuario = null, contadores = {} }) {
  const [maisAberto, setMaisAberto] = useState(false);
  const { tema, alternar } = useTema();
  const local = useLocation();
  const planos = itensPlanos(menu);
  const principais = planos.filter((i) => i.principal).slice(0, 4);
  // O que não está na barra do celular soma no botão "Mais".
  const contadorMais = planos.filter((i) => !principais.includes(i)).reduce((soma, i) => soma + (contadores[i.rota] || 0), 0);
  const atual = planos.find((i) => (i.rota === '/' ? local.pathname === '/' : local.pathname.startsWith(i.rota)));
  const temAvisos = planos.some((i) => i.rota === '/notificacoes');

  return (
    <div className="flex min-h-tela flex-col">
      {/* Cabeçalho de fora a fora */}
      <header className="sticky top-0 z-30 border-b border-borda/80 bg-superficie/85 pt-seguro-topo backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <Marca subtitulo="Clínica-Escola UNIVALE" />
            {atual && (
              <span className="hidden min-w-0 items-center gap-3 text-texto-suave md:flex lg:hidden">
                <span className="h-5 w-px bg-borda" aria-hidden="true" />
                <span className="truncate font-medium text-texto">{atual.rotulo}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            {temAvisos && (
              <Link to="/notificacoes" className={BOTAO_ICONE} aria-label="Avisos" title="Avisos">
                <Icone nome="notificacoes" />
                <Contador valor={contadores['/notificacoes']} className="absolute -right-1 -top-1" />
              </Link>
            )}
            <button
              type="button"
              onClick={alternar}
              className={BOTAO_ICONE}
              aria-label={tema === 'escuro' ? 'Usar tema claro' : 'Usar tema escuro'}
              title={tema === 'escuro' ? 'Tema claro' : 'Tema escuro'}
            >
              <Icone nome={tema === 'escuro' ? 'sol' : 'tema'} />
            </button>
            {areaUsuario && <span className="mx-1 hidden h-6 w-px bg-borda sm:block" aria-hidden="true" />}
            {areaUsuario}
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Menu lateral (computador), abaixo do cabeçalho */}
        <aside className="hidden lg:sticky lg:top-16 lg:block lg:h-[calc(100dvh-4rem)] lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-borda/80 lg:bg-superficie/60 lg:px-3 lg:py-5">
          <MenuCompleto menu={menu} contadores={contadores} />
        </aside>

        {/* Conteúdo: espaço embaixo para a barra do celular */}
        <main className="min-w-0 flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Barra inferior (celular) */}
      <nav
        aria-label="Atalhos"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-borda/80 bg-superficie/90 pb-seguro-baixo backdrop-blur-md lg:hidden"
      >
        {principais.map((item) => <LinkMenu key={item.rota} item={item} compacto contador={contadores[item.rota]} />)}
        <button
          type="button"
          onClick={() => setMaisAberto(true)}
          className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs text-texto-suave"
        >
          <span className="relative">
            <Icone nome="menu" className="h-6 w-6" />
            <Contador valor={contadorMais} className="absolute -right-3 -top-2" />
          </span>
          <span className="leading-none">Mais</span>
        </button>
      </nav>

      <Modal aberto={maisAberto} onFechar={() => setMaisAberto(false)} titulo="Menu" tamanho="sm">
        <MenuCompleto menu={menu} aoClicar={() => setMaisAberto(false)} contadores={contadores} />
      </Modal>
    </div>
  );
}
