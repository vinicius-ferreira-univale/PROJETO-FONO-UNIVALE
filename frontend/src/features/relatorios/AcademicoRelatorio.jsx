import { useState } from 'react';
import {
  Alert, Badge, BarraFiltros, Card, EmptyState, LoadingState, VisaoRegistros, textoResumo, useVisaoLista,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { SITUACAO_PERIODO, rotulo } from '../../lib/dominio';
import { useRelatorioAcademico } from './api';

/** Regras do relatório (também usadas na folha de impressão). */
export const alunosAtivos = (dados) => dados.alunos.filter((a) => a.situacao === 'ATIVO');
export const cargaDeAlunos = (dados) => alunosAtivos(dados).slice().sort((x, y) => y.pacientes_atuais - x.pacientes_atuais || x.aluno.localeCompare(y.aluno));
export const alunosSemPaciente = (dados) => alunosAtivos(dados).filter((a) => a.pacientes_atuais === 0);

const DESCRICOES = {
  carga: 'Alunos ativos e quantos pacientes ativos estão sob a responsabilidade de cada um, com os atendimentos realizados no período.',
  'sem-paciente': 'Alunos ativos que ainda não são responsáveis por nenhum paciente ativo.',
  matriculas: 'Matrículas por período letivo e grupo (ativas e encerradas).',
};

function Barra({ valor, maximo }) {
  const largura = maximo ? Math.max(valor ? 4 : 0, Math.round((valor / maximo) * 100)) : 0;
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-2 w-24 sm:w-32" aria-hidden="true">
        <rect x="0" y="0" width="100" height="8" rx="4" className="fill-superficie-2" />
        <rect x="0" y="0" width={largura} height="8" rx="4" className="fill-primaria" />
      </svg>
      <span className="font-semibold tabular-nums">{valor}</span>
    </span>
  );
}

/** Acadêmico (13.4): modo = carga | sem-paciente | matriculas. */
export function AcademicoRelatorio({ modo, periodo, periodoValido, filtroPeriodo }) {
  const consulta = useRelatorioAcademico(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [visao, setVisao] = useVisaoLista(`relatorio-academico-${modo}`);
  const dados = consulta.data;

  const alunos = dados ? filtrarPorTexto(modo === 'sem-paciente' ? alunosSemPaciente(dados) : cargaDeAlunos(dados), busca, (a) => [a.aluno, a.ra, a.grupos]) : [];
  const matriculas = dados
    ? filtrarPorTexto(dados.matriculas, busca, (m) => [m.periodo, m.grupo]).map((m) => ({ ...m, chave: `${m.id_periodo_letivo}-${m.id_grupo}` }))
    : [];
  const maximo = Math.max(0, ...alunos.map((a) => a.pacientes_atuais));
  const total = modo === 'matriculas' ? matriculas.length : alunos.length;

  const colunasAlunos = [
    { titulo: 'Aluno', render: (a) => (<><span className="block font-medium">{a.aluno}</span><span className="text-xs text-texto-suave">RA {a.ra}</span></>) },
    { titulo: 'Grupo (período)', render: (a) => a.grupos || <span className="text-alerta">sem matrícula ativa</span> },
    { titulo: 'Pacientes atuais', render: (a) => <Barra valor={a.pacientes_atuais} maximo={maximo} /> },
    { titulo: 'Atendimentos no período', direita: true, render: (a) => <span className="tabular-nums">{a.atendimentos_periodo}</span> },
  ];
  const colunasMatriculas = [
    { titulo: 'Período', render: (m) => (<><span className="block font-medium">{m.periodo}</span><Badge tom={SITUACAO_PERIODO[m.situacao_periodo]?.tom}>{rotulo(SITUACAO_PERIODO, m.situacao_periodo)}</Badge></>) },
    { titulo: 'Grupo', render: (m) => <span className="font-medium">{m.grupo}</span> },
    { titulo: 'Matrículas ativas', direita: true, render: (m) => <span className="font-semibold tabular-nums">{m.ativas}</span> },
    { titulo: 'Encerradas/trocadas', direita: true, render: (m) => <span className="tabular-nums">{m.outras}</span> },
  ];

  return (
    <>
      <p className="mb-3 text-sm text-texto-suave">{DESCRICOES[modo]}</p>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder={modo === 'matriculas' ? 'Período ou grupo' : 'Aluno, RA ou grupo'}
        temFiltro={Boolean(busca)}
        onLimpar={() => setBusca('')}
        resumo={periodoValido ? textoResumo(dados ? total : undefined, modo === 'matriculas' ? 'linha' : 'aluno', modo === 'matriculas' ? 'linhas' : 'alunos', consulta.isFetching) : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        {modo === 'carga' && filtroPeriodo}
      </BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && dados && total === 0 && (
        <Card><EmptyState titulo={modo === 'sem-paciente' ? 'Todos os alunos ativos têm paciente' : 'Nada encontrado'} /></Card>
      )}
      {periodoValido && dados && total > 0 && modo !== 'matriculas' && (
        <VisaoRegistros
          visao={visao}
          colunas={colunasAlunos}
          linhas={alunos}
          chave="id_aluno"
          render={(a) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium">{a.aluno}</span><Barra valor={a.pacientes_atuais} maximo={maximo} /></span>
              <span className="mt-1 block text-sm text-texto-suave">RA {a.ra} · {a.grupos || 'sem matrícula ativa'} · {a.atendimentos_periodo} atendimentos no período</span>
            </>
          )}
        />
      )}
      {periodoValido && dados && total > 0 && modo === 'matriculas' && (
        <VisaoRegistros
          visao={visao}
          colunas={colunasMatriculas}
          linhas={matriculas}
          chave="chave"
          render={(m) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium">{m.periodo} · {m.grupo}</span><span className="font-semibold tabular-nums">{m.ativas}</span></span>
              <span className="mt-1 block text-sm text-texto-suave">{m.ativas} ativas · {m.outras} encerradas/trocadas</span>
            </>
          )}
        />
      )}
    </>
  );
}
