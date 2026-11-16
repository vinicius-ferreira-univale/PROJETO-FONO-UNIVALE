import { Navigate, useLocation } from 'react-router';
import { LoadingState } from '../../components/ui';
import { useSessao } from './sessao';

/** Só mostra o conteúdo com login; sem login, vai para /login e volta para cá depois. */
export function RotaProtegida({ children }) {
  const { status } = useSessao();
  const local = useLocation();

  if (status === 'carregando') return <LoadingState className="min-h-tela" texto="Abrindo…" />;
  if (status === 'anonimo') return <Navigate to="/login" replace state={{ voltarPara: local.pathname + local.search }} />;
  return children;
}
