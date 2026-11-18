import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert, Badge, BarraFiltros, Card, EmptyState, LoadingState, Select, VisaoRegistros, textoResumo, useVisaoLista,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { cn } from '../../lib/cn';
import { SITUACAO_ATENDIMENTO, opcoes } from '../../lib/dominio';
import { dataHora, nomeCurto, prontuario } from '../../lib/format';
import { useRelatorioAtendimentos } from './api';
import { contarPorSituacao } from './catalogo';

/** Atendimentos do período (13.1): números por situação (clicáveis) + lista; até 400 dias. */
export function AtendimentosRelatorio({ periodo, periodoValido, filtroPeriodo, situacao, onSituacao }) {
  const navegar = useNavigate();
  const consulta = useRelatorioAtendimentos(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [visao, setVisao] = useVisaoLista('relatorio-atendimentos');
  const todos = consulta.data || [];
  const lista = filtrarPorTexto(todos, busca, (a) => [a.paciente, a.cod_prontuario, a.professor_responsavel, a.clinicas])
    .filter((a) => !situacao || a.situacao === situacao);
  const contagem = contarPorSituacao(todos);
  const selo = (a) => <Badge tom={SITUACAO_ATENDIMENTO[a.situacao]?.tom}>{SITUACAO_ATENDIMENTO[a.situacao]?.rotulo}</Badge>;
  const abrir = (a) => navegar(`/atendimentos/${a.id_atendimento}`);

  const colunas = [
    { titulo: 'Data/hora', render: (a) => <span className="tabular-nums">{dataHora(a.data_hora_agendada)}</span>, className: 'w-44' },
    { titulo: 'Paciente', render: (a) => (<><span className="block font-medium">{a.paciente}</span><span className="text-xs text-texto-suave">Pront. {prontuario(a.cod_prontuario)}</span></>) },
    { titulo: 'Professor', render: (a) => (a.professor_responsavel ? nomeCurto(a.professor_responsavel) : '—') },
    { titulo: 'Clínica', render: (a) => a.clinicas || '—' },
    { titulo: 'Situação', render: selo },
  ];

  return (
    <>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Paciente, prontuário, professor ou clínica"
        temFiltro={Boolean(busca || situacao)}
        onLimpar={() => { setBusca(''); onSituacao(''); }}
        resumo={periodoValido ? textoResumo(consulta.data ? lista.length : undefined, 'atendimento', 'atendimentos', consulta.isFetching) : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Todas as situações" value={situacao} onChange={(e) => onSituacao(e.target.value)} opcoes={opcoes(SITUACAO_ATENDIMENTO)} className="h-10 sm:w-44" />
        {filtroPeriodo}
      </BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && consulta.data && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-borda bg-superficie p-3 shadow-cartao">
            <p className="text-xs font-medium uppercase tracking-wide text-texto-suave">Total</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{todos.length}</p>
          </div>
          {contagem.map((c) => (
            <button
              key={c.situacao}
              type="button"
              onClick={() => onSituacao(situacao === c.situacao ? '' : c.situacao)}
              aria-pressed={situacao === c.situacao}
              className={cn('rounded-xl border bg-superficie p-3 text-left shadow-cartao transition-colors hover:border-primaria',
                situacao === c.situacao ? 'border-primaria ring-2 ring-primaria/30' : 'border-borda')}
            >
              <p className="text-xs font-medium uppercase tracking-wide text-texto-suave">{c.rotulo}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{c.total}</p>
              <p className="text-xs text-texto-suave">{todos.length ? `${Math.round((c.total / todos.length) * 100)}%` : '—'}</p>
            </button>
          ))}
        </div>
      )}
      {periodoValido && consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhum atendimento encontrado" /></Card>}
      {periodoValido && lista.length > 0 && (
        <VisaoRegistros
          visao={visao}
          colunas={colunas}
          linhas={lista}
          chave="id_atendimento"
          onLinha={abrir}
          render={(a) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium">{a.paciente}</span>{selo(a)}</span>
              <span className="mt-1 block text-sm text-texto-suave">{dataHora(a.data_hora_agendada)}{a.clinicas ? ` · ${a.clinicas}` : ''}</span>
            </>
          )}
        />
      )}
    </>
  );
}
