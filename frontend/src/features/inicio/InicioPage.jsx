import { Link } from 'react-router';
import { Alert, Badge, Card, CardHeader, EmptyState, Icone, LoadingState, Page, PageHeader } from '../../components/ui';

const ATALHO = 'inline-flex h-9 items-center gap-1.5 rounded-lg border border-borda bg-superficie-2 px-3 text-sm font-medium transition-colors hover:bg-borda/60';
import { cn } from '../../lib/cn';
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { hojeISO, hora, nomeCurto } from '../../lib/format';
import { useAgenda } from '../agenda/api';
import { useSessao } from '../auth/sessao';
import { usePendencias } from '../painel/api';
import { GRUPOS, ordemDoPerfil, textoDoPerfil } from '../painel/grupos';
import { useSaudeApi } from './api';
import { Indicadores } from './Indicadores';

/** Quatro números do painel; cada um leva à lista em /documentos. */
function ResumoPendencias({ perfil }) {
  const consulta = usePendencias();
  if (consulta.isPending) return <LoadingState />;
  if (consulta.isError) return <Alert tom="perigo" titulo="Pendências indisponíveis">{consulta.error.message}</Alert>;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {ordemDoPerfil(perfil).map((grupo) => {
        const total = consulta.data[grupo].total;
        return (
          <Link
            key={grupo}
            to={`/documentos#${grupo}`}
            className={cn('rounded-2xl border bg-superficie p-4 shadow-cartao transition-all hover:-translate-y-0.5 hover:shadow-elevado', total ? 'border-alerta/50' : 'border-borda/80')}
          >
            <span className="block text-3xl font-semibold tabular-nums">{total}</span>
            <span className="mt-1 block text-sm text-texto-suave">{textoDoPerfil(GRUPOS[grupo].titulo, perfil)}</span>
          </Link>
        );
      })}
    </div>
  );
}

/** Atendimentos de hoje (no escopo do usuário). */
function AgendaDeHoje() {
  const hoje = hojeISO();
  const agenda = useAgenda({ inicio: hoje, fim: hoje });
  const lista = agenda.data || [];
  return (
    <Card>
      <CardHeader titulo="Hoje na agenda" acoes={<Link to="/agenda" className="text-sm font-medium text-primaria">Ver agenda</Link>} />
      {agenda.isPending && <LoadingState />}
      {agenda.isError && <Alert tom="perigo" className="m-4">{agenda.error.message}</Alert>}
      {agenda.isSuccess && lista.length === 0 && <EmptyState titulo="Nenhum atendimento hoje." className="py-6" />}
      {lista.length > 0 && (
        <ul className="divide-y divide-borda">
          {lista.map((a) => {
            const s = SITUACAO_ATENDIMENTO[a.situacao];
            return (
              <li key={a.id_atendimento}>
                <Link to={`/atendimentos/${a.id_atendimento}`} className="flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-fundo">
                  <span className="w-12 shrink-0 tabular-nums text-texto-suave">{hora(a.data_hora_agendada)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{a.paciente}</span>
                    {a.clinicas && <span className="block truncate text-sm text-texto-suave">{a.clinicas}</span>}
                  </span>
                  <Badge tom={s?.tom}>{s?.rotulo}</Badge>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function SituacaoSistema() {
  const saude = useSaudeApi();
  const texto = saude.isPending ? 'verificando…' : saude.isError ? 'API fora do ar' : saude.data?.banco === 'ok' ? 'sistema no ar' : 'banco indisponível';
  const tom = saude.isPending ? 'neutro' : !saude.isError && saude.data?.banco === 'ok' ? 'sucesso' : 'perigo';
  return <p className="text-xs text-texto-suave">Situação: <Badge tom={tom}>{texto}</Badge></p>;
}

/** Painel inicial por perfil: pendências (quem lê documentos) e a agenda do dia (quem vê pacientes). */
export default function InicioPage() {
  const { usuario, pode } = useSessao();
  const painel = pode('RELATORIO_VER'); // coordenação e secretaria: dashboard do protótipo

  return (
    <Page largura="larga">
      <PageHeader
        titulo={painel ? 'Dashboard' : `Olá, ${nomeCurto(usuario.nome)}`}
        descricao={painel ? `Visão geral do sistema · olá, ${nomeCurto(usuario.nome)}` : 'Clínica-Escola de Fonoaudiologia · UNIVALE'}
        acoes={(
          <>
            {pode('USUARIO_GERENCIAR') && <Link to="/cadastros/equipe?tipo=ALUNO&novo=1" className={ATALHO}><Icone nome="aluno" className="h-4 w-4" /> Novo aluno</Link>}
            {pode('PACIENTE_CADASTRAR') && <Link to="/pacientes?novo=1" className={ATALHO}><Icone nome="paciente" className="h-4 w-4" /> Novo paciente</Link>}
            {pode('ATENDIMENTO_AGENDAR') && <Link to="/agenda?novo=1" className={cn(ATALHO, 'border-primaria bg-primaria text-primaria-texto hover:bg-primaria-forte')}><Icone nome="adicionar" className="h-4 w-4" /> Novo atendimento</Link>}
          </>
        )}
      />
      <div className="flex flex-col gap-5">
        {painel && <Indicadores />}
        {pode('DOCUMENTO_LER') && <ResumoPendencias perfil={usuario.perfil} />}
        {pode('PACIENTE_VER') && !painel && <AgendaDeHoje />}
        <SituacaoSistema />
      </div>
    </Page>
  );
}
