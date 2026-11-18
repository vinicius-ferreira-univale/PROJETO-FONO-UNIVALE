import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert, Badge, BarraFiltros, Card, EmptyState, LoadingState, Select, VisaoRegistros, textoResumo, useVisaoLista,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { cn } from '../../lib/cn';
import { SITUACAO_PACIENTE, opcoes } from '../../lib/dominio';
import { data, idade, nomeCurto, prontuario } from '../../lib/format';
import { useRelatorioPacientes } from './api';
import { DIAS_SEM_ATENDIMENTO, novosNoPeriodo, porFaixa, porSituacao, semAtendimento } from './pacientes';

const DESCRICOES = {
  situacao: 'Todos os pacientes, por situação, com aluno responsável e atendimentos.',
  novos: 'Pacientes cadastrados no período escolhido.',
  'sem-atendimento': 'Pacientes ativos sem atendimento realizado há algum tempo (ou que nunca tiveram).',
  'faixa-etaria': 'Quantos pacientes há em cada faixa de idade (hoje).',
};

/** Números clicáveis (filtro) no topo do relatório. */
function Numeros({ itens, ativo, onClicar }) {
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {itens.map((n) => (
        <button
          key={n.chave}
          type="button"
          disabled={!onClicar}
          onClick={() => onClicar?.(ativo === n.chave ? '' : n.chave)}
          aria-pressed={ativo === n.chave}
          className={cn('rounded-xl border bg-superficie p-3 text-left shadow-cartao transition-colors',
            onClicar && 'hover:border-primaria', ativo === n.chave ? 'border-primaria ring-2 ring-primaria/30' : 'border-borda')}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-texto-suave">{n.rotulo}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{n.valor}</p>
        </button>
      ))}
    </div>
  );
}

/** Pacientes (13.3): modo = situacao | novos | sem-atendimento | faixa-etaria. `dias` (sem atendimento) fica na URL. */
export function PacientesRelatorio({ modo, periodo, periodoValido, filtroPeriodo, dias, onDias }) {
  const navegar = useNavigate();
  const consulta = useRelatorioPacientes(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [situacao, setSituacao] = useState('');
  const [visao, setVisao] = useVisaoLista(`relatorio-pacientes-${modo}`);
  const todos = consulta.data || [];

  let base = todos;
  if (modo === 'novos') base = novosNoPeriodo(todos, periodo);
  if (modo === 'sem-atendimento') base = semAtendimento(todos, dias);
  const lista = filtrarPorTexto(base, busca, (p) => [p.paciente, p.cod_prontuario, p.aluno_responsavel])
    .filter((p) => !situacao || p.situacao === situacao);

  const selo = (p) => <Badge tom={SITUACAO_PACIENTE[p.situacao]?.tom}>{SITUACAO_PACIENTE[p.situacao]?.rotulo}</Badge>;
  const colunas = [
    { titulo: 'Paciente', render: (p) => (<><span className="block font-medium">{p.paciente}</span><span className="text-xs text-texto-suave">Pront. {prontuario(p.cod_prontuario)}{p.data_nascimento ? ` · ${idade(p.data_nascimento)}` : ''}</span></>) },
    { titulo: 'Situação', render: selo },
    { titulo: 'Aluno responsável', render: (p) => (p.aluno_responsavel ? nomeCurto(p.aluno_responsavel) : <span className="text-texto-suave">—</span>) },
    modo === 'novos'
      ? { titulo: 'Cadastrado em', render: (p) => <span className="tabular-nums">{data(p.data_hora_cadastro)}</span> }
      : { titulo: 'Último atendimento', render: (p) => (p.ultimo_atendimento ? <span className="tabular-nums">{data(p.ultimo_atendimento)}</span> : <span className="text-alerta">nunca</span>) },
    { titulo: 'Próximo', render: (p) => (p.proximo_atendimento ? <span className="tabular-nums">{data(p.proximo_atendimento)}</span> : <span className="text-texto-suave">—</span>) },
    { titulo: 'Realizados no período', direita: true, render: (p) => <span className="tabular-nums">{p.realizados_periodo}</span> },
  ];

  const faixas = modo === 'faixa-etaria' ? porFaixa(filtrarPorTexto(todos, busca, (p) => [p.paciente])) : [];
  const maiorFaixa = Math.max(0, ...faixas.map((f) => f.total));

  return (
    <>
      <p className="mb-3 text-sm text-texto-suave">{DESCRICOES[modo]}</p>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Paciente, prontuário ou aluno responsável"
        temFiltro={Boolean(busca || situacao)}
        onLimpar={() => { setBusca(''); setSituacao(''); }}
        resumo={periodoValido && modo !== 'faixa-etaria' ? textoResumo(consulta.data ? lista.length : undefined, 'paciente', 'pacientes', consulta.isFetching) : undefined}
        visao={modo !== 'faixa-etaria' ? visao : undefined}
        onVisao={modo !== 'faixa-etaria' ? setVisao : undefined}
      >
        {modo === 'sem-atendimento' && (
          <Select aria-label="Sem atendimento há" value={String(dias)} onChange={(e) => onDias(Number(e.target.value))} opcoes={DIAS_SEM_ATENDIMENTO.map((d) => ({ valor: String(d), rotulo: `Há mais de ${d} dias` }))} className="h-10 sm:w-44" />
        )}
        {modo !== 'sem-atendimento' && modo !== 'faixa-etaria' && (
          <Select aria-label="Situação" vazio="Todas as situações" value={situacao} onChange={(e) => setSituacao(e.target.value)} opcoes={opcoes(SITUACAO_PACIENTE)} className="h-10 sm:w-44" />
        )}
        {(modo === 'novos' || modo === 'situacao') && filtroPeriodo}
      </BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}

      {periodoValido && consulta.data && modo === 'situacao' && (
        <Numeros
          ativo={situacao}
          onClicar={setSituacao}
          itens={[{ chave: '__total', rotulo: 'Total', valor: todos.length }, ...porSituacao(todos).map((s) => ({ chave: s.situacao, rotulo: s.rotulo, valor: s.total }))]
            .map((n) => (n.chave === '__total' ? { ...n, chave: '' } : n))}
        />
      )}

      {periodoValido && consulta.data && modo === 'faixa-etaria' && (
        <Card>
          <ul className="divide-y divide-borda">
            {faixas.map((f) => {
              const largura = maiorFaixa ? Math.max(f.total ? 4 : 0, Math.round((f.total / maiorFaixa) * 100)) : 0;
              return (
                <li key={f.faixa} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                  <span className="w-44 shrink-0 font-medium">{f.faixa}</span>
                  <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="h-3 w-full sm:flex-1" aria-hidden="true">
                    <rect x="0" y="0" width="100" height="10" rx="5" className="fill-superficie-2" />
                    <rect x="0" y="0" width={largura} height="10" rx="5" className="fill-primaria" />
                  </svg>
                  <span className="w-40 shrink-0 text-right text-sm tabular-nums"><strong className="text-base">{f.total}</strong> ({f.ativos} ativos)</span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {periodoValido && consulta.isSuccess && modo !== 'faixa-etaria' && lista.length === 0 && (
        <Card><EmptyState titulo={modo === 'sem-atendimento' ? 'Todos os pacientes ativos tiveram atendimento recente' : 'Nenhum paciente encontrado'} /></Card>
      )}
      {periodoValido && modo !== 'faixa-etaria' && lista.length > 0 && (
        <VisaoRegistros
          visao={visao}
          colunas={colunas}
          linhas={lista}
          chave="id_paciente"
          onLinha={(p) => navegar(`/pacientes/${p.id_paciente}`)}
          render={(p) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium">{p.paciente}</span>{selo(p)}</span>
              <span className="mt-1 block text-sm text-texto-suave">
                Pront. {prontuario(p.cod_prontuario)} · último {p.ultimo_atendimento ? data(p.ultimo_atendimento) : 'nunca'}
                {p.aluno_responsavel ? ` · ${nomeCurto(p.aluno_responsavel)}` : ''}
              </span>
            </>
          )}
        />
      )}
    </>
  );
}
