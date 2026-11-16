import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Alert, LoadingState, Page, PageHeader } from '../../components/ui';
import { useSessao } from '../auth/sessao';
import { usePendencias } from './api';
import { GrupoPendencias } from './GrupoPendencias';
import { ordemDoPerfil } from './grupos';

/** Documentos pendentes: as quatro listas do painel, na ordem que importa para o perfil. */
export default function PendenciasPage() {
  const { usuario } = useSessao();
  const consulta = usePendencias();
  const { hash } = useLocation();

  // Veio de um número do Início (/documentos#rascunhos): rola até a lista quando ela aparecer.
  useEffect(() => {
    if (consulta.data && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [consulta.data, hash]);

  return (
    <Page>
      <PageHeader
        titulo="Documentos pendentes"
        descricao={usuario.perfil === 'ALUNO' ? 'Dos pacientes vinculados a você.' : 'De todos os pacientes da clínica.'}
      />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.data && (
        <div className="flex flex-col gap-4">
          {ordemDoPerfil(usuario.perfil).map((grupo) => (
            <GrupoPendencias key={grupo} id={grupo} grupo={grupo} perfil={usuario.perfil} lista={consulta.data[grupo]} limite={consulta.data.limite} />
          ))}
        </div>
      )}
    </Page>
  );
}
