import { Link, useNavigate } from 'react-router';
import { AppLayout } from '../../components/layout/AppLayout';
import { MENU } from '../../components/layout/menu';
import { Icone, ItemMenu, MenuSuspenso } from '../../components/ui';
import { cn } from '../../lib/cn';
import { useTamanhoFonte } from '../../lib/fonte';
import { PERFIL, rotulo } from '../../lib/dominio';
import { nomeCurto } from '../../lib/format';
import { useNovasNotificacoes } from '../notificacoes/api';
import { RotaProtegida } from './RotaProtegida';
import { useSessao } from './sessao';

/** Menu só com o que o usuário pode abrir; grupos vazios somem. */
function filtrarMenu(menu, pode) {
  return menu
    .map((item) => (item.grupo ? { ...item, itens: item.itens.filter((i) => pode(i.permissao)) } : item))
    .filter((item) => (item.grupo ? item.itens.length > 0 : pode(item.permissao)));
}

/** Iniciais para o avatar: "Miguel Antunes Pereira" → "MP". */
function iniciais(nome) {
  const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

/** Usuário no canto superior direito do cabeçalho: avatar, nome, perfil e menu (Minha conta, Sair). */
function Usuario() {
  const { usuario, sair } = useSessao();
  const navegar = useNavigate();
  const fonte = useTamanhoFonte();
  const perfil = usuario.perfis.includes('COORDENADOR') ? 'COORDENADOR' : usuario.perfil;
  const avatar = (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primaria-suave text-sm font-semibold text-primaria ring-1 ring-primaria/20">
      {iniciais(usuario.nome)}
    </span>
  );

  return (
    <MenuSuspenso
      rotulo="Menu do usuário"
      gatilho={(aberto) => (
        <>
          {avatar}
          <span className="hidden min-w-0 leading-tight md:block">
            <span className="block max-w-40 truncate text-sm font-semibold">{nomeCurto(usuario.nome)}</span>
            <span className="block text-xs text-texto-suave">{rotulo(PERFIL, perfil)}</span>
          </span>
          <Icone nome="seta-baixo" className={cn('hidden h-4 w-4 text-texto-suave transition-transform md:block', aberto && 'rotate-180')} />
        </>
      )}
    >
      {(fechar) => (
        <>
          <div className="flex items-center gap-3 px-3 pb-3 pt-2">
            {avatar}
            <div className="min-w-0 leading-tight">
              <p className="truncate font-semibold">{usuario.nome}</p>
              <p className="truncate text-xs text-texto-suave">{rotulo(PERFIL, perfil)}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-borda" />
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm">
            <span className="text-texto-suave">Tamanho da letra</span>
            <span className="flex items-center gap-1">
              <button type="button" onClick={fonte.diminuir} disabled={!fonte.podeDiminuir} className="h-9 w-9 rounded-lg border border-borda font-semibold hover:bg-superficie-2 disabled:opacity-40" aria-label="Diminuir a letra">A−</button>
              <span className="w-11 text-center tabular-nums text-texto-suave" aria-live="polite">{fonte.rotulo}</span>
              <button type="button" onClick={fonte.aumentar} disabled={!fonte.podeAumentar} className="h-9 w-9 rounded-lg border border-borda font-semibold hover:bg-superficie-2 disabled:opacity-40" aria-label="Aumentar a letra">A+</button>
            </span>
          </div>
          <div className="my-1 h-px bg-borda" />
          <ItemMenu como={Link} to="/minha-conta" onClick={fechar} icone={<Icone nome="usuario" className="text-texto-suave" />}>
            Minha conta
          </ItemMenu>
          <ItemMenu como={Link} to="/sobre" onClick={fechar} icone={<Icone nome="ajuda" className="text-texto-suave" />}>
            Sobre e suporte
          </ItemMenu>
          <ItemMenu
            perigo
            icone={<Icone nome="sair" />}
            onClick={async () => { fechar(); await sair(); navegar('/login', { replace: true }); }}
          >
            Sair
          </ItemMenu>
        </>
      )}
    </MenuSuspenso>
  );
}

/** Layout das telas internas: exige login e monta o menu pelas permissões. */
export default function LayoutComSessao() {
  return (
    <RotaProtegida>
      <LayoutInterno />
    </RotaProtegida>
  );
}

function LayoutInterno() {
  const { pode } = useSessao();
  const novas = useNovasNotificacoes();
  return <AppLayout menu={filtrarMenu(MENU, pode)} areaUsuario={<Usuario />} contadores={{ '/notificacoes': novas.data || 0 }} />;
}
