import { useNavigate, useSearchParams } from 'react-router';
import {
  AcoesLinha, Alert, Badge, BarraFiltros, Button, Card, EmptyState, FiltroPeriodo, Icone, LoadingState, Page, PageHeader, Select,
  VisaoRegistros, textoResumo, useVisaoLista,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { fimMes, inicioMes } from '../../lib/datas';
import { SITUACAO_ATENDIMENTO, opcoes } from '../../lib/dominio';
import { dataHora, diaSemana, hojeISO, nomeCurto, prontuario } from '../../lib/format';
import { useSessao } from '../auth/sessao';
import { useAgenda } from './api';
import { BotaoWhatsApp } from '../sistema/whatsapp';

/**
 * Atendimentos em lista (12.16): os mesmos da Agenda, para achar uma consulta pelo paciente sem procurar o dia.
 * Filtros na URL (/atendimentos?inicio=…&fim=…&situacao=…&busca=…); padrão: mês atual. Mais recentes primeiro.
 */
export default function AtendimentosPage() {
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const { pode } = useSessao();
  const [visao, setVisao] = useVisaoLista('atendimentos');
  const hoje = hojeISO();
  const inicio = params.get('inicio') || inicioMes(hoje);
  const fim = params.get('fim') || fimMes(hoje);
  const situacao = params.get('situacao') || '';
  const busca = params.get('busca') || '';
  const periodoValido = inicio <= fim;

  const consulta = useAgenda({ inicio, fim, situacao: situacao || undefined });
  const lista = filtrarPorTexto(consulta.data || [], busca, (a) => [a.paciente, a.cod_prontuario, a.professor_responsavel, a.clinicas])
    .slice()
    .sort((x, y) => y.data_hora_agendada.localeCompare(x.data_hora_agendada));

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    setParams(novos, { replace: true });
  }

  const abrir = (a) => navegar(`/atendimentos/${a.id_atendimento}`);
  const selo = (a) => <Badge tom={SITUACAO_ATENDIMENTO[a.situacao]?.tom}>{SITUACAO_ATENDIMENTO[a.situacao]?.rotulo}</Badge>;
  // Atendimento não tem lixeira nem "editar" genérico: tudo é feito na tela dele (ADR-19).
  const whatsapp = (a) => (
    <BotaoWhatsApp numero={a.whatsapp_paciente} paciente={a.paciente} atendimento={a} motivoInicial={{ AGENDADO: 'lembrete', FALTOU: 'falta' }[a.situacao] || 'contato'} rotulo="" className="h-9 w-9 justify-center hover:bg-sucesso-suave" />
  );
  const acoes = (a) => (
    <span className="inline-flex items-center gap-1">
      {a.whatsapp_paciente && whatsapp(a)}
      <AcoesLinha nome={a.paciente} onVer={() => abrir(a)} />
    </span>
  );
  const colunas = [
    { titulo: 'Data/hora', render: (a) => (<><span className="block tabular-nums">{dataHora(a.data_hora_agendada)}</span><span className="text-xs capitalize text-texto-suave">{diaSemana(a.data_hora_agendada)}</span></>), className: 'w-44' },
    { titulo: 'Paciente', render: (a) => (<><span className="block font-medium">{a.paciente}</span><span className="text-xs text-texto-suave">Pront. {prontuario(a.cod_prontuario)}</span></>) },
    { titulo: 'Professor', render: (a) => (a.professor_responsavel ? nomeCurto(a.professor_responsavel) : <span className="text-texto-suave">—</span>) },
    { titulo: 'Clínica', render: (a) => a.clinicas || <span className="text-texto-suave">—</span> },
    { titulo: 'Situação', render: selo },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-28' },
  ];
  const temFiltro = Boolean(busca || situacao || params.get('inicio') || params.get('fim'));

  return (
    <Page>
      <PageHeader
        titulo="Atendimentos"
        descricao="Todas as consultas do período. Clique numa linha para abrir a ficha do atendimento."
        acoes={pode('ATENDIMENTO_AGENDAR') && <Button onClick={() => navegar('/agenda?novo=1')}><Icone nome="adicionar" /> Novo atendimento</Button>}
      />
      <BarraFiltros
        busca={busca}
        onBusca={(v) => mudar('busca', v)}
        placeholder="Paciente, prontuário, professor ou clínica"
        temFiltro={temFiltro}
        onLimpar={() => setParams({}, { replace: true })}
        resumo={periodoValido ? textoResumo(consulta.data ? lista.length : undefined, 'atendimento', 'atendimentos', consulta.isFetching) : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Todas as situações" value={situacao} onChange={(e) => mudar('situacao', e.target.value)} opcoes={opcoes(SITUACAO_ATENDIMENTO)} className="h-10 sm:w-48" />
        <FiltroPeriodo inicio={inicio} fim={fim} onMudar={mudar} />
      </BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && consulta.isSuccess && lista.length === 0 && (
        <Card><EmptyState titulo={temFiltro ? 'Nenhum atendimento encontrado' : 'Nenhum atendimento neste mês'} descricao="Confira a busca, a situação ou o período." /></Card>
      )}
      {periodoValido && lista.length > 0 && (
        <VisaoRegistros
          visao={visao}
          colunas={colunas}
          linhas={lista}
          chave="id_atendimento"
          onLinha={abrir}
          acoes={acoes}
          render={(a) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium">{a.paciente}</span>{selo(a)}</span>
              <span className="mt-1 block text-sm text-texto-suave">
                {dataHora(a.data_hora_agendada)} · Pront. {prontuario(a.cod_prontuario)}{a.professor_responsavel ? ` · ${nomeCurto(a.professor_responsavel)}` : ''}
              </span>
              {a.clinicas && <span className="mt-0.5 block text-sm text-texto-suave">{a.clinicas}</span>}
            </>
          )}
        />
      )}
    </Page>
  );
}
