import { useState } from 'react';
import { Link } from 'react-router';
import {
  Alert, BarraFiltros, Card, CardHeader, Cartoes, EmptyState, LoadingState, Tabela, textoResumo, useVisaoLista,
} from '../../components/ui';
import { dataHora, plural } from '../../lib/format';
import { useRelatorioExtensionistas } from './api';

/** C5b: atendimentos em que o aluno responsável pelo paciente não executou (substituição deduzida, RN20). */
function Substituicoes({ lista }) {
  return (
    <Card className="mt-6">
      <CardHeader
        titulo="Substituições"
        descricao="Atendimentos realizados em que o aluno responsável pelo paciente na data não aparece como quem executou."
      />
      {lista.length === 0 ? (
        <EmptyState titulo="Nenhuma substituição no período." className="py-6" />
      ) : (
        <ul className="divide-y divide-borda">
          {lista.map((s) => (
            <li key={`${s.id_atendimento}-${s.aluno_responsavel_na_data}`}>
              <Link to={`/atendimentos/${s.id_atendimento}`} className="flex flex-col gap-0.5 px-4 py-3 text-[15px] hover:bg-fundo sm:flex-row sm:items-center sm:gap-3">
                <span className="w-36 shrink-0 tabular-nums text-texto-suave">{dataHora(s.data_hora_agendada)}</span>
                <span className="min-w-0 flex-1 font-medium">{s.paciente}</span>
                <span className="text-sm text-texto-suave">
                  Responsável: {s.aluno_responsavel_na_data} · Executou: {s.executaram || 'ninguém registrado'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** RF46: participação dos extensionistas no período (executou, acompanhou, total) + substituições. */
export function ExtensionistasRelatorio({ periodo, periodoValido, filtroPeriodo }) {
  const consulta = useRelatorioExtensionistas(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [visao, setVisao] = useVisaoLista('relatorio-extensionistas');
  const termo = busca.trim().toLowerCase();
  const lista = (consulta.data?.alunos || []).filter((a) => !termo
    || a.aluno.toLowerCase().includes(termo) || a.ra.toLowerCase().includes(termo));

  const colunas = [
    { titulo: 'Aluno', render: (a) => <span className="font-medium">{a.aluno}</span> },
    { titulo: 'RA', render: (a) => a.ra },
    { titulo: 'Executou', direita: true, render: (a) => a.executou },
    { titulo: 'Acompanhou', direita: true, render: (a) => a.acompanhou },
    { titulo: 'Total', direita: true, render: (a) => <span className="font-semibold">{a.total_atendimentos}</span> },
    { titulo: 'Pacientes', direita: true, render: (a) => a.pacientes },
  ];
  const cartao = (a) => (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="font-medium">{a.aluno}</span>
        <span className="text-lg font-semibold tabular-nums">{a.total_atendimentos}</span>
      </span>
      <span className="mt-1 block text-sm text-texto-suave">
        RA {a.ra} · executou {a.executou} · acompanhou {a.acompanhou} · {plural(a.pacientes, 'paciente')}
      </span>
    </>
  );

  return (
    <>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar aluno ou RA"
        temFiltro={Boolean(busca)}
        onLimpar={() => setBusca('')}
        resumo={periodoValido ? textoResumo(consulta.data ? lista.length : undefined, 'extensionista', 'extensionistas', consulta.isFetching) : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        {filtroPeriodo}
      </BarraFiltros>
      <p className="mb-3 text-sm text-texto-suave">Conta só atendimentos realizados no período.</p>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && consulta.isSuccess && lista.length === 0 && (
        <Card><EmptyState titulo={busca ? 'Nenhum aluno encontrado' : 'Nenhuma participação no período'} /></Card>
      )}
      {periodoValido && lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden lg:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_aluno" />
          </div>
          <div className={visao === 'lista' ? 'lg:hidden' : ''}>
            <Cartoes linhas={lista} chave="id_aluno" render={cartao} />
          </div>
        </>
      )}
      {periodoValido && consulta.data && <Substituicoes lista={consulta.data.substituicoes} />}
    </>
  );
}
