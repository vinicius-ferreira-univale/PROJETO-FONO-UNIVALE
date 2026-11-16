import { Link, useNavigate } from 'react-router';
import { AppLayout } from '../../components/layout/AppLayout';
import { MENU } from '../../components/layout/menu';
import { Icone } from '../../components/ui';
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

function Usuario() {
  const { usuario, sair } = useSessao();
  const navegar = useNavigate();
  const perfil = usuario.perfis.includes('COORDENADOR') ? 'COORDENADOR' : usuario.perfil;

  return (
    <div className="mt-2 flex items-center justify-between gap-2 rounded-lg px-3 py-2">
      <Link to="/minha-conta" className="min-w-0 rounded-md hover:underline" title="Minha conta">
        <p className="truncate text-sm font-medium">{nomeCurto(usuario.nome)}</p>
        <p className="truncate text-xs text-texto-suave">{rotulo(PERFIL, perfil)}</p>
      </Link>
      <button
        type="button"
        onClick={async () => { await sair(); navegar('/login', { replace: true }); }}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm text-texto-suave hover:bg-superficie-2 hover:text-texto"
      >
        <Icone nome="sair" /> Sair
      </button>
    </div>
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
  return <AppLayout menu={filtrarMenu(MENU, pode)} rodapeMenu={<Usuario />} contadores={{ '/notificacoes': novas.data || 0 }} />;
}
