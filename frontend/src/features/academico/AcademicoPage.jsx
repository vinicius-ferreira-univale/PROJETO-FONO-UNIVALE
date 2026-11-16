import { useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  Alert, Badge, Button, Card, Checkbox, EmptyState, Field, Input, LoadingState, Modal, Page, PageHeader, Select, useToast,
} from '../../components/ui';
import { cn } from '../../lib/cn';
import { SITUACAO_CADASTRO, SITUACAO_MATRICULA, SITUACAO_PERIODO, opcoes, rotulo } from '../../lib/dominio';
import { data, plural } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useAlunosOpcoes } from '../pacientes/api';
import {
  useFinalizarMatricula, useGrupos, useMatricular, useMatriculas, usePeriodos, useSalvarGrupo, useSalvarPeriodo,
} from './api';

/** Janela padrão de formulário: erro geral no topo, Salvar no rodapé. */
function Janela({ titulo, descricao, id, salvando, erro, onFechar, children }) {
  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={titulo}
      descricao={descricao}
      tamanho="sm"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form={id} carregando={salvando}>Salvar</Button></>)}
    >
      {erro && !Object.keys(erro.porCampo || {}).length && <Alert tom="perigo" className="mb-4">{erro.message}</Alert>}
      {children}
    </Modal>
  );
}

function useEnvio(mutacao, onFechar) {
  const [erro, setErro] = useState(null);
  const toast = useToast();
  async function enviar(evento, variaveis) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await mutacao.mutateAsync(variaveis);
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }
  return { erro, porCampo: erro?.porCampo || {}, enviar };
}

// ---------------------------------------------------------------- Períodos

function FormPeriodo({ periodo, onFechar }) {
  const [dados, setDados] = useState({
    periodo: periodo?.periodo || '', data_inicio: periodo?.data_inicio || '', data_fim: periodo?.data_fim || '', situacao: periodo?.situacao || 'ATIVO',
  });
  const salvar = useSalvarPeriodo();
  const { erro, porCampo, enviar } = useEnvio(salvar, onFechar);
  const muda = (campo) => (e) => setDados({ ...dados, [campo]: e.target.value });
  const corpo = periodo ? dados : { periodo: dados.periodo, data_inicio: dados.data_inicio, data_fim: dados.data_fim };

  return (
    <Janela titulo={periodo ? 'Editar período letivo' : 'Novo período letivo'} id="form-periodo" salvando={salvar.isPending} erro={erro} onFechar={onFechar}>
      <form id="form-periodo" onSubmit={(e) => enviar(e, { id: periodo?.id_periodo_letivo, dados: corpo })} className="flex flex-col gap-4">
        <Field rotulo="Período" obrigatorio erro={porCampo.periodo} ajuda="Ex.: 2026/2">
          <Input value={dados.periodo} onChange={muda('periodo')} maxLength={20} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field rotulo="Início" obrigatorio erro={porCampo.data_inicio}><Input type="date" value={dados.data_inicio} onChange={muda('data_inicio')} /></Field>
          <Field rotulo="Fim" obrigatorio erro={porCampo.data_fim}><Input type="date" value={dados.data_fim} onChange={muda('data_fim')} /></Field>
        </div>
        {periodo && (
          <Field rotulo="Situação"><Select opcoes={opcoes(SITUACAO_PERIODO)} value={dados.situacao} onChange={muda('situacao')} /></Field>
        )}
      </form>
    </Janela>
  );
}

function Periodos() {
  const consulta = usePeriodos();
  const [editando, setEditando] = useState(null);
  const lista = consulta.data || [];
  return (
    <>
      <div className="mb-3 flex justify-end"><Button onClick={() => setEditando('novo')}>Novo período</Button></div>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhum período cadastrado" descricao='Comece pelo semestre atual, ex.: "2026/2".' /></Card>}
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {lista.map((p) => {
          const s = SITUACAO_PERIODO[p.situacao];
          return (
            <li key={p.id_periodo_letivo}>
              <button type="button" onClick={() => setEditando(p)} className="flex w-full items-start justify-between gap-3 rounded-xl border border-borda bg-superficie p-4 text-left hover:border-primaria/50">
                <span>
                  <span className="block font-medium">{p.periodo}</span>
                  <span className="mt-0.5 block text-sm text-texto-suave">{data(p.data_inicio)} a {data(p.data_fim)} · {plural(p.alunos_ativos, 'aluno ativo', 'alunos ativos')}</span>
                </span>
                <Badge tom={s?.tom}>{s?.rotulo}</Badge>
              </button>
            </li>
          );
        })}
      </ul>
      {editando && <FormPeriodo periodo={editando === 'novo' ? null : editando} onFechar={() => setEditando(null)} />}
    </>
  );
}

// ---------------------------------------------------------------- Grupos

function FormGrupo({ grupo, onFechar }) {
  const [nome, setNome] = useState(grupo?.grupo || '');
  const [ativo, setAtivo] = useState(grupo ? grupo.situacao === 'ATIVO' : true);
  const salvar = useSalvarGrupo();
  const { erro, porCampo, enviar } = useEnvio(salvar, onFechar);
  const dados = grupo ? { grupo: nome, situacao: ativo ? 'ATIVO' : 'INATIVO' } : { grupo: nome };
  return (
    <Janela titulo={grupo ? 'Editar grupo' : 'Novo grupo'} id="form-grupo" salvando={salvar.isPending} erro={erro} onFechar={onFechar}>
      <form id="form-grupo" onSubmit={(e) => enviar(e, { id: grupo?.id_grupo, dados })} className="flex flex-col gap-4">
        <Field rotulo="Grupo" obrigatorio erro={porCampo.grupo} ajuda="Ex.: GP1. Grupo só organiza: não dá permissão.">
          <Input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={50} />
        </Field>
        {grupo && <Checkbox rotulo="Ativo (aparece ao matricular)" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} />}
      </form>
    </Janela>
  );
}

function Grupos() {
  const consulta = useGrupos();
  const [editando, setEditando] = useState(null);
  const lista = consulta.data || [];
  return (
    <>
      <div className="mb-3 flex justify-end"><Button onClick={() => setEditando('novo')}>Novo grupo</Button></div>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhum grupo cadastrado" /></Card>}
      <ul className="grid gap-2 sm:grid-cols-3 xl:grid-cols-4">
        {lista.map((g) => {
          const s = SITUACAO_CADASTRO[g.situacao];
          return (
            <li key={g.id_grupo}>
              <button type="button" onClick={() => setEditando(g)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-borda bg-superficie p-4 text-left hover:border-primaria/50">
                <span className="font-medium">{g.grupo}</span>
                <Badge tom={s?.tom}>{s?.rotulo}</Badge>
              </button>
            </li>
          );
        })}
      </ul>
      {editando && <FormGrupo grupo={editando === 'novo' ? null : editando} onFechar={() => setEditando(null)} />}
    </>
  );
}

// ---------------------------------------------------------------- Matrículas

/** Matricular (aluno novo no período) ou trocar de grupo (aluno já matriculado). */
function FormMatricula({ idPeriodo, aluno, grupos, onFechar }) {
  const [busca, setBusca] = useState('');
  const buscaAtrasada = useAtrasado(busca.trim());
  const alunos = useAlunosOpcoes(buscaAtrasada, !aluno);
  const [idAluno, setIdAluno] = useState(aluno?.id_aluno || '');
  const [idGrupo, setIdGrupo] = useState('');
  const matricular = useMatricular();
  const { erro, porCampo, enviar } = useEnvio(matricular, onFechar);
  const ativos = grupos.filter((g) => g.situacao === 'ATIVO' && g.id_grupo !== aluno?.id_grupo);

  return (
    <Janela
      titulo={aluno ? 'Trocar de grupo' : 'Matricular aluno'}
      descricao={aluno ? `${aluno.aluno} · hoje no ${aluno.grupo}. A matrícula atual será encerrada hoje.` : undefined}
      id="form-matricula"
      salvando={matricular.isPending}
      erro={erro}
      onFechar={onFechar}
    >
      <form id="form-matricula" onSubmit={(e) => enviar(e, { idPeriodo, dados: { id_aluno: Number(idAluno), id_grupo: Number(idGrupo) } })} className="flex flex-col gap-4">
        {!aluno && (
          <>
            <Field rotulo="Buscar aluno" ajuda="Nome ou RA">
              <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Digite para buscar" />
            </Field>
            <Field rotulo="Aluno" obrigatorio erro={porCampo.id_aluno}>
              <Select vazio="Escolha o aluno" opcoes={(alunos.data || []).map((a) => ({ valor: a.id_aluno, rotulo: `${a.nome_completo} · RA ${a.ra}` }))} value={idAluno} onChange={(e) => setIdAluno(e.target.value)} />
            </Field>
          </>
        )}
        <Field rotulo={aluno ? 'Novo grupo' : 'Grupo'} obrigatorio erro={porCampo.id_grupo}>
          <Select vazio="Escolha o grupo" opcoes={ativos.map((g) => ({ valor: g.id_grupo, rotulo: g.grupo }))} value={idGrupo} onChange={(e) => setIdGrupo(e.target.value)} />
        </Field>
      </form>
    </Janela>
  );
}

function Matriculas() {
  const periodos = usePeriodos();
  const grupos = useGrupos();
  const ativosPeriodos = (periodos.data || []).filter((p) => p.situacao === 'ATIVO');
  const [idPeriodo, setIdPeriodo] = useState('');
  const periodoEscolhido = idPeriodo || ativosPeriodos[0]?.id_periodo_letivo || '';
  const consulta = useMatriculas(periodoEscolhido);
  const finalizar = useFinalizarMatricula();
  const toast = useToast();
  const [janela, setJanela] = useState(null); // null | 'nova' | matrícula (troca)
  const lista = consulta.data || [];

  async function mudarSituacao(m, situacao) {
    try {
      const r = await finalizar.mutateAsync({ id: m.id_matricula, situacao });
      toast.sucesso(r.message);
    } catch (e) {
      toast.erro(e.message);
    }
  }

  if (periodos.isPending || grupos.isPending) return <LoadingState />;
  if (!ativosPeriodos.length) return <Card><EmptyState titulo="Nenhum período ativo" descricao="Cadastre o período letivo na aba Períodos." /></Card>;

  return (
    <>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <Field rotulo="Período" className="sm:w-56">
          <Select opcoes={ativosPeriodos.map((p) => ({ valor: p.id_periodo_letivo, rotulo: p.periodo }))} value={periodoEscolhido} onChange={(e) => setIdPeriodo(e.target.value)} />
        </Field>
        <Button onClick={() => setJanela('nova')}>Matricular aluno</Button>
      </div>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhuma matrícula neste período" /></Card>}
      <ul className="flex flex-col gap-2">
        {lista.map((m) => {
          const s = SITUACAO_MATRICULA[m.situacao];
          const ativa = m.situacao === 'ATIVA';
          return (
            <li key={m.id_matricula} className={cn('flex flex-col gap-2 rounded-xl border border-borda bg-superficie p-4 sm:flex-row sm:items-center', !ativa && 'opacity-75')}>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{m.aluno} <span className="font-normal text-texto-suave">· RA {m.ra}</span></span>
                <span className="block text-sm text-texto-suave">{m.grupo} · desde {data(m.data_inicio)}{m.data_fim ? ` até ${data(m.data_fim)}` : ''}</span>
              </span>
              <Badge tom={s?.tom}>{rotulo(SITUACAO_MATRICULA, m.situacao)}</Badge>
              {ativa && (
                <span className="flex flex-wrap gap-1">
                  <Button tamanho="sm" variante="secundaria" onClick={() => setJanela(m)}>Trocar grupo</Button>
                  <Button tamanho="sm" variante="fantasma" onClick={() => mudarSituacao(m, 'TRANCADA')}>Trancar</Button>
                  <Button tamanho="sm" variante="fantasma" onClick={() => mudarSituacao(m, 'CANCELADA')}>Cancelar</Button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {janela && (
        <FormMatricula
          idPeriodo={periodoEscolhido}
          aluno={janela === 'nova' ? null : janela}
          grupos={grupos.data || []}
          onFechar={() => setJanela(null)}
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------- Página

const ABAS = [
  { id: 'matriculas', rotulo: 'Matrículas', Componente: Matriculas },
  { id: 'periodos', rotulo: 'Períodos', Componente: Periodos },
  { id: 'grupos', rotulo: 'Grupos', Componente: Grupos },
];

/** Acadêmico (M03): períodos letivos, grupos (GP) e matrículas dos alunos. A aba fica na URL (?aba=). */
export default function AcademicoPage() {
  const [params, setParams] = useSearchParams();
  const aba = ABAS.find((a) => a.id === params.get('aba')) || ABAS[0];
  return (
    <Page>
      <PageHeader titulo="Períodos e grupos" descricao="Um grupo ativo por aluno em cada período. Trocar de grupo encerra a matrícula anterior." />
      <div role="tablist" className="mb-4 inline-flex rounded-lg bg-superficie-2 p-0.5">
        {ABAS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={a.id === aba.id}
            onClick={() => setParams({ aba: a.id }, { replace: true })}
            className={cn('h-9 rounded-md px-4 text-sm', a.id === aba.id ? 'bg-superficie text-texto shadow-sm' : 'text-texto-suave hover:text-texto')}
          >
            {a.rotulo}
          </button>
        ))}
      </div>
      <aba.Componente />
    </Page>
  );
}
