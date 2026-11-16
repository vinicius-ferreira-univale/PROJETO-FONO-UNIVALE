import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  Alert, Badge, Button, Card, Checkbox, EmptyState, LoadingState, Page, PageHeader, Paginacao, ResumoLista, useToast,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import { PERFIL, rotulo } from '../../lib/dominio';
import { dataHora } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useMarcarLida, useNotificacoes } from './api';
import { NovoAviso } from './NovoAviso';

// Onde abrir o registro de origem, e a permissão para abrir (sem ela, o aviso aparece, mas não abre).
const DESTINOS = {
  EVOLUCOES: { rota: (id) => `/atendimentos/${id}`, permissao: 'DOCUMENTO_LER' },
  PTDS: { rota: (id) => `/atendimentos/${id}`, permissao: 'DOCUMENTO_LER' },
  PTGS: { rota: (id) => `/pacientes/${id}`, permissao: 'DOCUMENTO_LER' },
  ANAMNESES: { rota: (id) => `/anamneses/${id}`, permissao: 'DOCUMENTO_LER' },
  PACIENTES: { rota: (id) => `/pacientes/${id}`, permissao: 'PACIENTE_VER' },
  ATENDIMENTOS: { rota: (id) => `/atendimentos/${id}`, permissao: 'PACIENTE_VER' },
};

/** Quadro de avisos (RF42): automáticos e da coordenação; "nova" é por pessoa. */
export default function NotificacoesPage() {
  const { pode } = useSessao();
  const navegar = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const filtros = { pagina: params.get('pagina') || 1, novas: params.get('novas') === '1' ? 1 : undefined };
  const consulta = useNotificacoes(filtros);
  const marcar = useMarcarLida();
  const [escrevendo, setEscrevendo] = useState(false);
  const lista = consulta.data?.data || [];
  const meta = consulta.data?.meta;

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    if (chave !== 'pagina') novos.delete('pagina');
    setParams(novos, { replace: true });
  }

  function abrir(aviso) {
    if (aviso.nova) marcar.mutate(aviso.id_notificacao);
    const destino = DESTINOS[aviso.tabela_ref];
    if (destino && aviso.id_destino && pode(destino.permissao)) navegar(destino.rota(aviso.id_destino));
  }

  async function marcarTodas() {
    const r = await marcar.mutateAsync(null);
    toast.sucesso(r.message);
  }

  return (
    <Page>
      <PageHeader
        titulo="Avisos"
        descricao="Avisos automáticos do sistema e recados da coordenação."
        acoes={(
          <>
            <Button variante="secundaria" onClick={marcarTodas} carregando={marcar.isPending && marcar.variables === null}>Marcar todas como lidas</Button>
            {pode('AVISO_PUBLICAR') && <Button onClick={() => setEscrevendo(true)}>Novo aviso</Button>}
          </>
        )}
      />
      <div className="mb-2">
        <Checkbox rotulo="Só as novas" checked={Boolean(filtros.novas)} onChange={(e) => mudar('novas', e.target.checked ? '1' : '')} />
      </div>
      <ResumoLista total={meta?.total} singular="aviso" plural="avisos" carregando={consulta.isFetching} />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && (
        <Card><EmptyState titulo={filtros.novas ? 'Nenhum aviso novo' : 'Nenhum aviso ainda'} /></Card>
      )}
      {lista.length > 0 && (
        <ul className="flex flex-col gap-2">
          {lista.map((n) => {
            const destino = DESTINOS[n.tabela_ref];
            const abre = Boolean(destino && n.id_destino && pode(destino.permissao));
            return (
              <li key={n.id_notificacao}>
                <button
                  type="button"
                  onClick={() => abrir(n)}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-xl border bg-superficie p-4 text-left',
                    n.nova ? 'border-primaria/40' : 'border-borda',
                    (abre || n.nova) && 'hover:border-primaria/60',
                  )}
                >
                  <span aria-hidden className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', n.nova ? 'bg-primaria' : 'bg-transparent')} />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block text-[15px]', n.nova && 'font-semibold')}>{n.mensagem}</span>
                    <span className="mt-1 block text-sm text-texto-suave">
                      {n.autor} · {dataHora(n.data_hora)}{abre ? ' · tocar para abrir' : ''}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    {n.nova && <Badge tom="primaria">Nova</Badge>}
                    {n.perfil_destino && <Badge>{`Para ${rotulo(PERFIL, n.perfil_destino)}`}</Badge>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <Paginacao meta={meta} onPagina={(p) => mudar('pagina', String(p))} />
      {escrevendo && <NovoAviso onFechar={() => setEscrevendo(false)} />}
    </Page>
  );
}
