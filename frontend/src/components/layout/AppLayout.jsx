import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { cn } from '../../lib/cn';
import { useTema } from '../../lib/tema';
import { Icone } from '../ui/Icone';
import { Modal } from '../ui/Modal';
import { MENU, itensPlanos } from './menu';

// Estrutura de todas as telas internas:
// computador (lg+): menu lateral fixo · celular: barra superior + barra inferior com 4 atalhos e "Mais".

/** Bolinha com número (ex.: avisos novos). Some quando é zero. */
function Contador({ valor, className }) {
  if (!valor) return null;
  return (
    <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-perigo px-1.5 text-xs font-semibold leading-none text-white', className)}>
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
        compacto
          ? 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs'
          : 'flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px]',
        isActive
          ? (compacto ? 'font-semibold text-primaria' : 'bg-primaria-suave font-medium text-primaria')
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
    <nav aria-label="Menu principal" className="flex flex-col gap-1">
      {menu.map((item) => (item.grupo ? (
        <div key={item.grupo} className="mt-4">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-texto-suave">{item.grupo}</p>
          {item.itens.map((sub) => <LinkMenu key={sub.rota} item={sub} aoClicar={aoClicar} contador={contadores[sub.rota]} />)}
        </div>
      ) : (
        <LinkMenu key={item.rota} item={item} aoClicar={aoClicar} contador={contadores[item.rota]} />
      )))}
    </nav>
  );
}

function Marca() {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primaria text-sm font-bold text-primaria-texto">F</span>
      <div className="leading-tight">
        <p className="font-semibold">APP FONO</p>
        <p className="text-xs text-texto-suave">Clínica-Escola UNIVALE</p>
      </div>
    </div>
  );
}

/** contadores: { rota: número } — bolinha no item do menu (ex.: { '/notificacoes': 3 }). */
export function AppLayout({ menu = MENU, rodapeMenu = null, contadores = {} }) {
  const [maisAberto, setMaisAberto] = useState(false);
  const { tema, alternar } = useTema();
  const local = useLocation();
  const planos = itensPlanos(menu);
  const principais = planos.filter((i) => i.principal).slice(0, 4);
  // O que não está na barra do celular soma no botão "Mais".
  const contadorMais = planos.filter((i) => !principais.includes(i)).reduce((soma, i) => soma + (contadores[i.rota] || 0), 0);
  const atual = planos.find((i) => (i.rota === '/' ? local.pathname === '/' : local.pathname.startsWith(i.rota)));

  const botaoTema = (
    <button
      type="button"
      onClick={alternar}
      className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-texto-suave hover:bg-superficie-2 hover:text-texto"
    >
      <Icone nome="tema" /> Tema {tema === 'escuro' ? 'claro' : 'escuro'}
    </button>
  );

  return (
    <div className="min-h-tela lg:flex">
      {/* Menu lateral (computador) */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-tela lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-borda lg:bg-superficie">
        <div className="px-5 py-5"><Marca /></div>
        <div className="flex-1 overflow-y-auto px-3"><MenuCompleto menu={menu} contadores={contadores} /></div>
        <div className="border-t border-borda p-3">
          {botaoTema}
          {rodapeMenu}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior (celular) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-borda bg-superficie/95 px-4 pt-seguro-topo backdrop-blur lg:hidden">
          <p className="font-semibold">{atual?.rotulo || 'APP FONO'}</p>
          <span className="text-xs text-texto-suave">APP FONO</span>
        </header>

        {/* Conteúdo: espaço embaixo para a barra do celular */}
        <main className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Barra inferior (celular) */}
      <nav
        aria-label="Atalhos"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-borda bg-superficie pb-seguro-baixo lg:hidden"
      >
        {principais.map((item) => <LinkMenu key={item.rota} item={item} compacto contador={contadores[item.rota]} />)}
        <button
          type="button"
          onClick={() => setMaisAberto(true)}
          className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs text-texto-suave"
        >
          <span className="relative">
            <Icone nome="mais" className="h-6 w-6" />
            <Contador valor={contadorMais} className="absolute -right-3 -top-2" />
          </span>
          <span className="leading-none">Mais</span>
        </button>
      </nav>

      <Modal aberto={maisAberto} onFechar={() => setMaisAberto(false)} titulo="Menu" tamanho="sm">
        <MenuCompleto menu={menu} aoClicar={() => setMaisAberto(false)} contadores={contadores} />
        <div className="mt-4 border-t border-borda pt-3">
          {botaoTema}
          {rodapeMenu}
        </div>
      </Modal>
    </div>
  );
}
