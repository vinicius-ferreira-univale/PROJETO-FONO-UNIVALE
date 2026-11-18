import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert, Badge, BarraFiltros, Card, EmptyState, LoadingState, Select, VisaoRegistros, textoResumo, useVisaoLista,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { SITUACAO_ATENDIMENTO } from '../../lib/dominio';
import { dataHora, nomeCurto, prontuario, texto } from '../../lib/format';
import { useRelatorioCancelamentos } from './api';

const OPCOES = [
  { valor: 'CANCELADO', rotulo: 'Cancelados' },
  { valor: 'REMARCADO', rotulo: 'Remarcados' },
];

/** Cancelamentos e remarcações do período, com o motivo e quem registrou (13.2). */
export function CancelamentosRelatorio({ periodo, periodoValido, filtroPeriodo }) {
  const navegar = useNavigate();
  const consulta = useRelatorioCancelamentos(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [situacao, setSituacao] = useState('');
  const [visao, setVisao] = useVisaoLista('relatorio-cancelamentos');
  const todos = consulta.data || [];
  const lista = filtrarPorTexto(todos, busca, (c) => [c.paciente, c.cod_prontuario, c.justificativa_situacao, c.registrado_por])
    .filter((c) => !situacao || c.situacao === situacao);
  const selo = (c) => <Badge tom={SITUACAO_ATENDIMENTO[c.situacao]?.tom}>{SITUACAO_ATENDIMENTO[c.situacao]?.rotulo}</Badge>;
  const colunas = [
    { titulo: 'Data/hora', render: (c) => <span className="tabular-nums">{dataHora(c.data_hora_agendada)}</span>, className: 'w-40' },
    { titulo: 'Paciente', render: (c) => (<><span className="block font-medium">{c.paciente}</span><span className="text-xs text-texto-suave">Pront. {prontuario(c.cod_prontuario)}</span></>) },
    { titulo: 'Situação', render: selo },
    { titulo: 'Motivo', render: (c) => <span className="text-sm">{texto(c.justificativa_situacao)}</span> },
    { titulo: 'Registrado por', render: (c) => (c.registrado_por ? `${nomeCurto(c.registrado_por)} · ${dataHora(c.data_hora_situacao)}` : '—') },
  ];
  const cancelados = todos.filter((c) => c.situacao === 'CANCELADO').length;

  return (
    <>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Paciente, prontuário, motivo ou quem registrou"
        temFiltro={Boolean(busca || situacao)}
        onLimpar={() => { setBusca(''); setSituacao(''); }}
        resumo={periodoValido ? textoResumo(consulta.data ? lista.length : undefined, 'registro', 'registros', consulta.isFetching) : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Cancelados e remarcados" value={situacao} onChange={(e) => setSituacao(e.target.value)} opcoes={OPCOES} className="h-10 sm:w-52" />
        {filtroPeriodo}
      </BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && consulta.data && (
        <p className="mb-3 text-sm text-texto-suave">{cancelados} cancelado(s) e {todos.length - cancelados} remarcado(s) no período. O motivo pode conter dado de saúde: cada consulta fica registrada na auditoria (LGPD).</p>
      )}
      {periodoValido && consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhum cancelamento ou remarcação" /></Card>}
      {periodoValido && lista.length > 0 && (
        <VisaoRegistros
          visao={visao}
          colunas={colunas}
          linhas={lista}
          chave="id_atendimento"
          onLinha={(c) => navegar(`/atendimentos/${c.id_atendimento}`)}
          render={(c) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium">{c.paciente}</span>{selo(c)}</span>
              <span className="mt-1 block text-sm text-texto-suave">{dataHora(c.data_hora_agendada)} · {texto(c.justificativa_situacao)}</span>
            </>
          )}
        />
      )}
    </>
  );
}
