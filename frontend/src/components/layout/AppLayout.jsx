import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { cn } from '../../lib/cn';
import { useTamanhoFonte } from '../../lib/fonte';
import { useTema } from '../../lib/tema';
import { Icone } from '../ui/Icone';
import { Modal } from '../ui/Modal';
import { Logomarca, useNomes } from '../../features/sistema/identidade';
import { MENU, itensPlanos } from './menu';

// Estrutura de todas as telas internas (Fase 12):
//  • computador (lg+): menu lateral azul-escuro de altura inteira (marca + recolher no topo, grupos); cabeçalho fino só sobre o
//    conteúdo (trilha com a tela atual em destaque; avisos, tema e usuário à direita);
//  • celular: cabeçalho com a marca + barra inferior com 4 atalhos e "Mais". Avisos, tema e usuário sempre à direita.

const CHAVE_RECOLHIDO = 'app-fono:menu-recolhido';

function lerRecolhido() {
  try {
    return localStorage.getItem(CHAVE_RECOLHIDO) === '1';
  } catch {
    return false;
  }
}

/**
 * Item ativo: o caminho bate e os filtros da rota (?tipo=ALUNO) também; vence o mais específico.
 * Assim "Alunos" e "Toda a equipe" (mesma tela) não acendem juntos.
 */
function itemAtivo(itens, local) {
  const atuais = new URLSearchParams(local.search);
  let melhor = null;
  let pontos = -1;
  for (const item of itens) {
    const [caminho, consulta = ''] = item.rota.split('?');
    const caminhoBate = caminho === '/' ? local.pathname === '/' : local.pathname === caminho || local.pathname.startsWith(`${caminho}/`);
    if (!caminhoBate) continue;
    const filtros = [...new URLSearchParams(consulta)];
    if (filtros.some(([k, v]) => atuais.get(k) !== v)) continue;
    const p = caminho.length * 10 + filtros.length;
    if (p > pontos) { melhor = item; pontos = p; }
  }
  return melhor;
}

/** Bolinha com número (ex.: avisos novos). Some quando é zero. */
function Contador({ valor, className }) {
  if (!valor) return null;
  return (
    <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-perigo px-1.5 text-f11 font-semibold leading-none text-white', className)}>
      {valor > 99 ? '99+' : valor}
      <span className="sr-only"> novos</span>
    </span>
  );
}

const ESTILOS = {
  // Menu lateral escuro (computador)
  lateral: {
    base: 'group relative flex min-h-10 items-center gap-3 rounded-xl px-3 text-f14 transition-colors',
    ativo: 'bg-superficie font-semibold text-texto shadow-elevado',
    inativo: 'text-menu-texto hover:bg-menu-hover hover:text-white',
  },
  // Dentro da janela "Mais" (celular), fundo claro
  modal: {
    base: 'flex min-h-11 items-center gap-3 rounded-xl px-3 text-f15 transition-colors',
    ativo: 'bg-primaria-suave font-semibold text-primaria',
    inativo: 'text-texto-suave hover:bg-superficie-2 hover:text-texto',
  },
};

function LinkMenu({ item, ativo, variante = 'lateral', recolhido = false, aoClicar, contador = 0 }) {
  const e = ESTILOS[variante];
  return (
    <Link
      to={item.rota}
      onClick={aoClicar}
      title={recolhido ? item.rotulo : undefined}
      aria-current={ativo ? 'page' : undefined}
      className={cn(e.base, ativo ? e.ativo : e.inativo, recolhido && 'justify-center px-0')}
    >
      <span className="relative">
        <Icone nome={item.icone} className="h-[19px] w-[19px]" />
        {recolhido && <Contador valor={contador} className="absolute -right-3 -top-2" />}
      </span>
      <span className={recolhido ? 'sr-only' : 'flex-1 truncate'}>{item.rotulo}</span>
      {!recolhido && <Contador valor={contador} />}
    </Link>
  );
}

function MenuCompleto({ menu, ativo, variante = 'lateral', recolhido = false, aoClicar, contadores }) {
  const titulo = variante === 'lateral' ? 'text-menu-suave' : 'text-texto-suave';
  return (
    <nav aria-label="Menu principal" className="flex flex-col">
      {menu.map((g, i) => (
        <div key={g.grupo} className={cn(i > 0 && 'mt-5')}>
          {recolhido
            ? i > 0 && <div className="mx-3 mb-3 h-px bg-menu-hover" aria-hidden="true" />
            : <p className={cn('px-3 pb-1.5 text-f11 font-semibold uppercase tracking-wider', titulo)}>{g.grupo}</p>}
          <div className="flex flex-col gap-0.5">
            {g.itens.map((item) => (
              <LinkMenu
                key={item.rota}
                item={item}
                ativo={item === ativo}
                variante={variante}
                recolhido={recolhido}
                aoClicar={aoClicar}
                contador={contadores[item.rota]}
              />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Marca({ recolhido = false, escura = false }) {
  const nomes = useNomes();
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria">
      <Logomarca
        tipo="curso"
        className="h-9 w-9 shrink-0 rounded-xl bg-white p-0.5 shadow-elevado ring-1 ring-white/15"
        reserva={(
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primaria to-primaria-forte text-sm font-bold text-primaria-texto shadow-elevado ring-1 ring-white/15">
            F
          </span>
        )}
      />
      <span className={cn('min-w-0 leading-tight', recolhido && 'sr-only')}>
        <span className={cn('block truncate text-f15 font-semibold tracking-tight', escura && 'text-white')}>{nomes.aplicacao}</span>
        <span className={cn('block truncate text-f11', escura ? 'text-menu-suave' : 'hidden text-texto-suave sm:block')} title={nomes.clinica}>{nomes.clinica}</span>
      </span>
    </Link>
  );
}

/** Botão só com ícone, para o cabeçalho. */
const BOTAO_ICONE = 'relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-texto-suave transition-colors hover:bg-superficie-2 hover:text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaria';

/**
 * contadores: { rota: número } — bolinha no item do menu (ex.: { '/notificacoes': 3 }).
 * areaUsuario: menu do usuário, no canto superior direito (nome, perfil, Minha conta, Sair).
 */
export function AppLayout({ menu = MENU, areaUsuario = null, contadores = {} }) {
  const [maisAberto, setMaisAberto] = useState(false);
  const [recolhido, setRecolhido] = useState(lerRecolhido);
  const { tema, alternar } = useTema();
  const fonte = useTamanhoFonte();
  const local = useLocation();
  const planos = itensPlanos(menu);
  const ativo = itemAtivo(planos, local);
  const grupoAtivo = menu.find((g) => g.itens.includes(ativo))?.grupo;
  const principais = planos.filter((i) => i.principal).slice(0, 4);
  // O que não está na barra do celular soma no botão "Mais".
  const contadorMais = planos.filter((i) => !principais.includes(i)).reduce((soma, i) => soma + (contadores[i.rota] || 0), 0);
  const temAvisos = planos.some((i) => i.rota === '/notificacoes');

  function alternarMenu() {
    const novo = !recolhido;
    setRecolhido(novo);
    try {
      localStorage.setItem(CHAVE_RECOLHIDO, novo ? '1' : '0');
    } catch {
      // Sem armazenamento: vale só até recarregar.
    }
  }
  const largura = recolhido ? 'lg:w-[76px]' : 'lg:w-64';

  return (
    <div className="min-h-tela lg:flex">
      {/* Menu lateral escuro de altura inteira (computador): marca no topo, navegação, recolher no rodapé */}
      <aside
        className={cn(
          'hidden lg:sticky lg:top-0 lg:flex lg:h-tela lg:shrink-0 lg:flex-col lg:bg-menu lg:transition-[width]',
          largura,
        )}
      >
        <div className={cn('flex h-16 shrink-0 items-center gap-2 border-b border-white/10', recolhido ? 'justify-center px-2' : 'pl-4 pr-2')}>
          <Marca recolhido={recolhido} escura />
          {!recolhido && (
            <button
              type="button"
              onClick={alternarMenu}
              className="ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-menu-suave transition-colors hover:bg-menu-hover hover:text-white"
              aria-label="Recolher o menu"
              title="Recolher o menu"
            >
              <Icone nome="recolher" className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className={cn('flex-1 overflow-y-auto py-5', recolhido ? 'px-2.5' : 'px-3')}>
          <MenuCompleto menu={menu} ativo={ativo} recolhido={recolhido} contadores={contadores} />
        </div>
        {!recolhido && (
          <Link to="/sobre" className="mx-3 mb-3 flex shrink-0 items-center justify-center rounded-xl bg-white px-3 py-2 transition-opacity hover:opacity-90" title="Sobre o sistema e suporte">
            <Logomarca tipo="instituicao" className="h-8 max-w-full" reserva={<span className="text-xs font-semibold text-menu">UNIVALE</span>} />
          </Link>
        )}
        {recolhido && (
          <div className="shrink-0 border-t border-white/10 p-2">
            <button
              type="button"
              onClick={alternarMenu}
              className="flex min-h-10 w-full items-center justify-center rounded-xl text-menu-suave transition-colors hover:bg-menu-hover hover:text-white"
              aria-label="Expandir o menu"
              title="Expandir o menu"
            >
              <Icone nome="expandir" className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>

      <div className="flex min-h-tela min-w-0 flex-1 flex-col">
        {/* Cabeçalho do conteúdo: trilha à esquerda; avisos, tema e usuário à direita */}
        <header className="sticky top-0 z-30 border-b border-borda bg-superficie pt-seguro-topo">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="lg:hidden"><Marca /></span>
              {ativo && (
                <nav aria-label="Você está em" className="hidden min-w-0 items-center gap-2 text-sm md:flex">
                  <Link to="/" aria-label="Início" className="text-texto-suave transition-colors hover:text-primaria"><Icone nome="inicio" className="h-4 w-4" /></Link>
                  {grupoAtivo && grupoAtivo !== 'Principal' && (
                    <>
                      <Icone nome="expandir" className="h-3.5 w-3.5 text-texto-suave/60" />
                      <span className="text-texto-suave">{grupoAtivo}</span>
                    </>
                  )}
                  <Icone nome="expandir" className="h-3.5 w-3.5 text-texto-suave/60" />
                  <span className="truncate rounded-md bg-primaria-suave px-2 py-0.5 font-semibold text-primaria">{ativo.rotulo}</span>
                </nav>
              )}
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5">
              {temAvisos && (
                <Link to="/notificacoes" className={BOTAO_ICONE} aria-label="Avisos" title="Avisos">
                  <Icone nome="notificacoes" />
                  <Contador valor={contadores['/notificacoes']} className="absolute -right-1 -top-1 ring-2 ring-superficie" />
                </Link>
              )}
              <div className="hidden items-center sm:flex" role="group" aria-label={`Tamanho da letra: ${fonte.rotulo}`}>
                <button type="button" onClick={fonte.diminuir} disabled={!fonte.podeDiminuir} className={cn(BOTAO_ICONE, 'w-9 font-semibold disabled:opacity-40')} aria-label="Diminuir a letra" title={`Diminuir a letra (${fonte.rotulo})`}>
                  <span aria-hidden="true" className="leading-none">A<span className="align-top text-[10px]">−</span></span>
                </button>
                <button type="button" onClick={fonte.aumentar} disabled={!fonte.podeAumentar} className={cn(BOTAO_ICONE, 'w-9 font-semibold disabled:opacity-40')} aria-label="Aumentar a letra" title={`Aumentar a letra (${fonte.rotulo})`}>
                  <span aria-hidden="true" className="text-[18px] leading-none">A<span className="align-top text-[11px]">+</span></span>
                </button>
              </div>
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
        {principais.map((item) => {
          const eAtivo = item === ativo;
          return (
            <Link
              key={item.rota}
              to={item.rota}
              aria-current={eAtivo ? 'page' : undefined}
              className={cn('flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs transition-colors', eAtivo ? 'font-semibold text-primaria' : 'text-texto-suave')}
            >
              <span className="relative">
                <Icone nome={item.icone} className="h-6 w-6" />
                <Contador valor={contadores[item.rota]} className="absolute -right-3 -top-2" />
              </span>
              <span className="leading-none">{item.rotulo}</span>
            </Link>
          );
        })}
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
        <MenuCompleto menu={menu} ativo={ativo} variante="modal" aoClicar={() => setMaisAberto(false)} contadores={contadores} />
      </Modal>
    </div>
  );
}
