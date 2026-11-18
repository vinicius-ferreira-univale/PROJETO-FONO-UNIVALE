import { useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  Abas, AcoesLinha, Alert, Badge, BarraFiltros, Button, Card, Cartoes, Checkbox, Confirmar, Detalhes, EmptyState, Field, Icone, Input,
  LoadingState, Modal, Page, PageHeader, Select, Tabela, textoResumo, useToast, useVisaoLista, VisaoRegistros,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { cn } from '../../lib/cn';
import { SITUACAO_CADASTRO, SITUACAO_MATRICULA, SITUACAO_PERIODO, opcoes, rotulo } from '../../lib/dominio';
import { data, plural } from '../../lib/format';
import { EscolherAluno } from '../pacientes/Seletores';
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
  const [janela, setJanela] = useState(null); // { tipo: 'novo' | 'ver' | 'editar', periodo? }
  const todos = consulta.data || [];
  const [busca, setBusca] = useState('');
  const [situacaoFiltro, setSituacaoFiltro] = useState('');
  const [visao, setVisao] = useVisaoLista('periodos');
  const lista = filtrarPorTexto(todos, busca, (p) => [p.periodo]) .filter((x) => !situacaoFiltro || x.situacao === situacaoFiltro);
  const temFiltro = Boolean(busca || situacaoFiltro);
  const fechar = () => setJanela(null);
  const situacao = (p) => <Badge tom={SITUACAO_PERIODO[p.situacao]?.tom}>{SITUACAO_PERIODO[p.situacao]?.rotulo}</Badge>;
  // Sem lixeira: o período é encerrado ou cancelado pela situação, na edição (ADR-19).
  const acoes = (p) => (
    <AcoesLinha nome={p.periodo} onVer={() => setJanela({ tipo: 'ver', periodo: p })} onEditar={() => setJanela({ tipo: 'editar', periodo: p })} />
  );
  const colunas = [
    { titulo: 'Período', render: (p) => <span className="font-medium">{p.periodo}</span> },
    { titulo: 'Início', render: (p) => data(p.data_inicio) },
    { titulo: 'Fim', render: (p) => data(p.data_fim) },
    { titulo: 'Alunos ativos', render: (p) => p.alunos_ativos, direita: true },
    { titulo: 'Situação', render: situacao },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-28' },
  ];
  return (
    <>
      <div className="mb-3 flex justify-end"><Button onClick={() => setJanela({ tipo: 'novo' })}><Icone nome="adicionar" /> Novo período</Button></div>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar período (ex.: 2026/2)…"
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(''); setSituacaoFiltro(''); }}
        resumo={consulta.isSuccess ? textoResumo(lista.length, 'período', 'períodos') : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Todas as situações" value={situacaoFiltro} onChange={(e) => setSituacaoFiltro(e.target.value)} opcoes={opcoes(SITUACAO_PERIODO)} className="h-10 sm:w-48" />
      </BarraFiltros>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && temFiltro && <Card><EmptyState titulo="Nada encontrado" descricao="Confira a busca ou limpe os filtros." /></Card>}
      {consulta.isSuccess && todos.length === 0 && <Card><EmptyState titulo="Nenhum período cadastrado" descricao='Comece pelo semestre atual, ex.: "2026/2".' /></Card>}
      {lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden md:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_periodo_letivo" onLinha={(p) => setJanela({ tipo: 'ver', periodo: p })} />
          </div>
          <div className={visao === 'lista' ? 'md:hidden' : ''}>
            <Cartoes
              linhas={lista}
              chave="id_periodo_letivo"
              onLinha={(p) => setJanela({ tipo: 'ver', periodo: p })}
              acoes={acoes}
              render={(p) => (
                <span className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block font-medium">{p.periodo}</span>
                    <span className="mt-0.5 block text-sm text-texto-suave">{data(p.data_inicio)} a {data(p.data_fim)} · {plural(p.alunos_ativos, 'aluno ativo', 'alunos ativos')}</span>
                  </span>
                  {situacao(p)}
                </span>
              )}
            />
          </div>
        </>
      )}
      {janela?.tipo === 'ver' && (
        <Modal
          aberto
          onFechar={fechar}
          titulo={`Período ${janela.periodo.periodo}`}
          tamanho="sm"
          rodape={(<><Button variante="secundaria" onClick={fechar}>Fechar</Button><Button onClick={() => setJanela({ tipo: 'editar', periodo: janela.periodo })}><Icone nome="editar" /> Editar</Button></>)}
        >
          <Detalhes itens={[
            { rotulo: 'Período', valor: janela.periodo.periodo },
            { rotulo: 'Situação', valor: situacao(janela.periodo) },
            { rotulo: 'Início', valor: data(janela.periodo.data_inicio) },
            { rotulo: 'Fim', valor: data(janela.periodo.data_fim) },
            { rotulo: 'Alunos ativos', valor: janela.periodo.alunos_ativos },
          ]}
          />
        </Modal>
      )}
      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && <FormPeriodo periodo={janela.periodo || null} onFechar={fechar} />}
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

/** Lixeira = inativar o grupo (ADR-19); seta circular = reativar. */
function MudarSituacaoGrupo({ grupo, onFechar }) {
  const salvar = useSalvarGrupo();
  const toast = useToast();
  const inativar = grupo.situacao === 'ATIVO';
  async function confirmar() {
    try {
      const r = await salvar.mutateAsync({ id: grupo.id_grupo, dados: { situacao: inativar ? 'INATIVO' : 'ATIVO' } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Confirmar
      titulo={inativar ? `Inativar o grupo ${grupo.grupo}?` : `Reativar o grupo ${grupo.grupo}?`}
      mensagem={inativar ? 'Ele deixa de aparecer ao matricular. As matrículas antigas continuam, e você pode reativar quando quiser.' : 'Ele volta a aparecer ao matricular.'}
      rotuloConfirmar={inativar ? 'Inativar' : 'Reativar'}
      perigo={inativar}
      carregando={salvar.isPending}
      onConfirmar={confirmar}
      onFechar={onFechar}
    />
  );
}

function Grupos() {
  const consulta = useGrupos();
  const [janela, setJanela] = useState(null); // { tipo: 'novo' | 'ver' | 'editar' | 'situacao', grupo? }
  const todos = consulta.data || [];
  const [busca, setBusca] = useState('');
  const [situacaoFiltro, setSituacaoFiltro] = useState('');
  const [visao, setVisao] = useVisaoLista('grupos');
  const lista = filtrarPorTexto(todos, busca, (g) => [g.grupo, ...g.alunos.map((a) => a.nome_completo)])
    .filter((g) => !situacaoFiltro || g.situacao === situacaoFiltro);
  const temFiltro = Boolean(busca || situacaoFiltro);
  const fechar = () => setJanela(null);
  const situacao = (g) => <Badge tom={SITUACAO_CADASTRO[g.situacao]?.tom}>{SITUACAO_CADASTRO[g.situacao]?.rotulo}</Badge>;
  const acoes = (g) => (
    <AcoesLinha
      nome={g.grupo}
      onVer={() => setJanela({ tipo: 'ver', grupo: g })}
      onEditar={() => setJanela({ tipo: 'editar', grupo: g })}
      onInativar={g.situacao === 'ATIVO' ? () => setJanela({ tipo: 'situacao', grupo: g }) : undefined}
      onReativar={g.situacao !== 'ATIVO' ? () => setJanela({ tipo: 'situacao', grupo: g }) : undefined}
    />
  );
  return (
    <>
      <div className="mb-3 flex justify-end"><Button onClick={() => setJanela({ tipo: 'novo' })}><Icone nome="adicionar" /> Novo grupo</Button></div>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar grupo ou aluno…"
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(''); setSituacaoFiltro(''); }}
        resumo={consulta.isSuccess ? textoResumo(lista.length, 'grupo', 'grupos') : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Todas as situações" value={situacaoFiltro} onChange={(e) => setSituacaoFiltro(e.target.value)} opcoes={opcoes(SITUACAO_CADASTRO)} className="h-10 sm:w-48" />
      </BarraFiltros>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo={temFiltro ? 'Nada encontrado' : 'Nenhum grupo cadastrado'} /></Card>}
      {lista.length > 0 && (
        // Lista (tabela) ou cartões com os alunos de matrícula ativa (como no protótipo).
        <VisaoRegistros
          visao={visao}
          colunas={[
            { titulo: 'Grupo', render: (g) => <span className="font-medium">{g.grupo}</span> },
            { titulo: 'Alunos', render: (g) => plural(g.alunos.length, 'aluno matriculado', 'alunos matriculados') },
            { titulo: 'Períodos', render: (g) => g.periodos.join(', ') || <span className="text-texto-suave">—</span> },
            { titulo: 'Situação', render: situacao },
            { titulo: 'Ações', render: acoes, direita: true, className: 'w-36' },
          ]}
          linhas={lista}
          chave="id_grupo"
          onLinha={(g) => setJanela({ tipo: 'ver', grupo: g })}
          acoes={acoes}
          render={(g) => (
            <span className="flex flex-col gap-3">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-base font-semibold">{g.grupo}</span>
                  <span className="block text-xs text-texto-suave">{g.periodos.length ? `Períodos: ${g.periodos.join(', ')}` : 'Sem matrícula ativa'}</span>
                </span>
                {situacao(g)}
              </span>
              <span className="inline-flex items-center gap-1.5 self-start rounded-lg bg-superficie-2 px-2.5 py-1 text-xs font-medium">
                <Icone nome="aluno" className="h-4 w-4 text-primaria" /> {plural(g.alunos.length, 'aluno matriculado', 'alunos matriculados')}
              </span>
              {g.alunos.length > 0 && (
                <span className="flex flex-col gap-1">
                  {g.alunos.slice(0, 4).map((a) => (
                    <span key={a.id_aluno} className="flex items-center justify-between gap-2 rounded-lg border border-borda/70 px-2.5 py-1.5 text-sm">
                      <span className="truncate">{a.nome_completo}</span>
                      <span className="shrink-0 font-mono text-[11px] text-texto-suave">RA {a.ra}</span>
                    </span>
                  ))}
                  {g.alunos.length > 4 && <span className="text-xs text-texto-suave">e mais {g.alunos.length - 4}…</span>}
                </span>
              )}
            </span>
          )}
        />
      )}
      {janela?.tipo === 'ver' && (
        <Modal
          aberto
          onFechar={fechar}
          titulo={`Grupo ${janela.grupo.grupo}`}
          tamanho="sm"
          rodape={(<><Button variante="secundaria" onClick={fechar}>Fechar</Button><Button onClick={() => setJanela({ tipo: 'editar', grupo: janela.grupo })}><Icone nome="editar" /> Editar</Button></>)}
        >
          <Detalhes itens={[
            { rotulo: 'Grupo', valor: janela.grupo.grupo },
            { rotulo: 'Situação', valor: situacao(janela.grupo) },
            {
              rotulo: 'Alunos com matrícula ativa',
              largo: true,
              valor: janela.grupo.alunos.length
                ? janela.grupo.alunos.map((a) => `${a.nome_completo} (RA ${a.ra}, ${a.periodo})`).join('\n')
                : 'Nenhum aluno vinculado no momento.',
            },
          ]}
          />
        </Modal>
      )}
      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && <FormGrupo grupo={janela.grupo || null} onFechar={fechar} />}
      {janela?.tipo === 'situacao' && <MudarSituacaoGrupo grupo={janela.grupo} onFechar={fechar} />}
    </>
  );
}

// ---------------------------------------------------------------- Matrículas

/** Matricular (aluno novo no período) ou trocar de grupo (aluno já matriculado). */
function FormMatricula({ idPeriodo, aluno, grupos, onFechar }) {
  const [escolhido, setEscolhido] = useState(null);
  const [escolhendo, setEscolhendo] = useState(false);
  const idAluno = aluno?.id_aluno || escolhido?.id_aluno || '';
  const [idGrupo, setIdGrupo] = useState('');
  const matricular = useMatricular();
  const { erro, porCampo, enviar } = useEnvio(matricular, onFechar);
  const ativos = grupos.filter((g) => g.situacao === 'ATIVO' && g.id_grupo !== aluno?.id_grupo);

  return (
    <>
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
          <Field rotulo="Aluno" obrigatorio erro={porCampo.id_aluno}>
            {escolhido ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-primaria bg-primaria-suave px-3 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{escolhido.nome_completo}</span>
                  <span className="block text-sm text-texto-suave">RA {escolhido.ra}</span>
                </span>
                <Button variante="secundaria" tamanho="sm" onClick={() => setEscolhendo(true)}>Trocar</Button>
              </div>
            ) : (
              <Button variante="secundaria" onClick={() => setEscolhendo(true)} className="self-start"><Icone nome="aluno" /> Escolher aluno</Button>
            )}
          </Field>
        )}
        <Field rotulo={aluno ? 'Novo grupo' : 'Grupo'} obrigatorio erro={porCampo.id_grupo}>
          <Select vazio="Escolha o grupo" opcoes={ativos.map((g) => ({ valor: g.id_grupo, rotulo: g.grupo }))} value={idGrupo} onChange={(e) => setIdGrupo(e.target.value)} />
        </Field>
      </form>
    </Janela>
    {escolhendo && <EscolherAluno onEscolher={(a) => { setEscolhido(a); setEscolhendo(false); }} onFechar={() => setEscolhendo(false)} />}
    </>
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

// Mesma ordem e nomes do menu lateral (Gestão acadêmica): Grupos, Matrículas, Períodos letivos.
const ABAS = [
  { id: 'grupos', rotulo: 'Grupos', icone: 'grupos', titulo: 'Grupos', Componente: Grupos },
  { id: 'matriculas', rotulo: 'Matrículas', icone: 'matriculas', titulo: 'Matrículas', Componente: Matriculas },
  { id: 'periodos', rotulo: 'Períodos letivos', icone: 'periodos', titulo: 'Períodos letivos', Componente: Periodos },
];

/** Acadêmico (M03): períodos letivos, grupos (GP) e matrículas dos alunos. A aba fica na URL (?aba=). */
export default function AcademicoPage() {
  const [params, setParams] = useSearchParams();
  const aba = ABAS.find((a) => a.id === params.get('aba')) || ABAS[0];
  return (
    <Page>
      <PageHeader titulo={aba.titulo} descricao="Um grupo ativo por aluno em cada período. Trocar de grupo encerra a matrícula anterior." />
      <Abas abas={ABAS} ativa={aba.id} onMudar={(id) => setParams({ aba: id }, { replace: true })} rotulo="Acadêmico" />
      <aba.Componente />
    </Page>
  );
}
