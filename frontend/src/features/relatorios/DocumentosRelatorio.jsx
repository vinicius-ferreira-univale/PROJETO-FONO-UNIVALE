import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert, Badge, BadgeSituacao, BarraFiltros, Card, CardHeader, EmptyState, LoadingState, Tabela, VisaoRegistros, textoResumo, useVisaoLista,
} from '../../components/ui';
import { filtrarPorTexto } from '../../lib/busca';
import { SITUACAO_ATENDIMENTO, TIPO_FORMULARIO, rotulo } from '../../lib/dominio';
import { data, dataHora, nomeCurto, prontuario } from '../../lib/format';
import { useRelatorioDocumentos } from './api';
import {
  NOME_DOCUMENTO, anamnesesPorTipo, duracao, horasAteAprovar, pendenciasPorAutor, pendentes, porAprovador, porTipoDocumento, tempoAteAprovar,
} from './documentos';

const DESCRICOES = {
  pendencias: 'Documentos criados no período que ainda estão em rascunho ou aguardando aprovação, por quem criou.',
  aprovacao: 'Quanto tempo os documentos aprovados levaram entre a criação e a aprovação.',
  anamneses: 'Anamneses criadas no período, por tipo e situação (inclusive inativadas).',
  'sem-evolucao': 'Atendimentos já passados (realizados, faltas, cancelados) sem evolução ou com evolução ainda em rascunho.',
};

/** Link para o lugar onde o documento é aberto (atendimento, ficha ou anamnese). */
function destino(d) {
  if (d.documento === 'ANAMNESE') return `/anamneses/${d.id}`;
  if (d.id_atendimento) return `/atendimentos/${d.id_atendimento}`;
  return `/pacientes/${d.id_paciente}`;
}

/** Documentos clínicos (13.5): modo = pendencias | aprovacao | anamneses | sem-evolucao. Sem conteúdo clínico. */
export function DocumentosRelatorio({ modo, periodo, periodoValido, filtroPeriodo }) {
  const navegar = useNavigate();
  const consulta = useRelatorioDocumentos(periodo, periodoValido);
  const [busca, setBusca] = useState('');
  const [visao, setVisao] = useVisaoLista(`relatorio-documentos-${modo}`);
  const dados = consulta.data;
  const docs = dados ? filtrarPorTexto(dados.documentos, busca, (d) => [d.paciente, d.criado_por, d.aprovado_por, NOME_DOCUMENTO[d.documento]]) : [];

  let total;
  let corpo = null;
  if (dados && modo === 'pendencias') {
    const autores = pendenciasPorAutor(docs);
    const lista = pendentes(docs);
    total = lista.length;
    corpo = lista.length === 0 ? <Card><EmptyState titulo="Nenhum documento pendente no período" /></Card> : (
      <>
        <Card className="mb-4">
          <CardHeader titulo="Por quem criou" />
          <Tabela
            colunas={[
              { titulo: 'Pessoa', render: (l) => <span className="font-medium">{l.autor}</span> },
              { titulo: 'Rascunhos', direita: true, render: (l) => l.RASCUNHO },
              { titulo: 'Aguardando aprovação', direita: true, render: (l) => l.AGUARDANDO_APROVACAO },
              { titulo: 'Total', direita: true, render: (l) => <strong>{l.total}</strong> },
            ]}
            linhas={autores}
            chave="autor"
          />
        </Card>
        <VisaoRegistros
          visao={visao}
          colunas={[
            { titulo: 'Documento', render: (d) => <span className="font-medium">{NOME_DOCUMENTO[d.documento]}{d.tipo_formulario ? ` · ${rotulo(TIPO_FORMULARIO, d.tipo_formulario)}` : ''}</span> },
            { titulo: 'Paciente', render: (d) => d.paciente },
            { titulo: 'Criado por', render: (d) => nomeCurto(d.criado_por) },
            { titulo: 'Criado em', render: (d) => <span className="tabular-nums">{dataHora(d.data_hora_criacao)}</span> },
            { titulo: 'Situação', render: (d) => <BadgeSituacao situacao={d.situacao} /> },
          ]}
          linhas={lista.map((d) => ({ ...d, chave: `${d.documento}-${d.id}` }))}
          chave="chave"
          onLinha={(d) => navegar(destino(d))}
          render={(d) => (
            <>
              <span className="flex items-start justify-between gap-2"><span className="font-medium">{NOME_DOCUMENTO[d.documento]} · {d.paciente}</span><BadgeSituacao situacao={d.situacao} /></span>
              <span className="mt-1 block text-sm text-texto-suave">{nomeCurto(d.criado_por)} · {dataHora(d.data_hora_criacao)}</span>
            </>
          )}
        />
      </>
    );
  }

  if (dados && modo === 'aprovacao') {
    const aprovados = docs.filter((d) => horasAteAprovar(d) !== null);
    total = aprovados.length;
    const colunasTempo = (titulo) => [
      { titulo, render: (l) => <span className="font-medium">{l.grupo}</span> },
      { titulo: 'Aprovados', direita: true, render: (l) => l.aprovados },
      { titulo: 'Média', direita: true, render: (l) => duracao(l.media) },
      { titulo: 'Mediana', direita: true, render: (l) => duracao(l.mediana) },
      { titulo: 'Mais demorado', direita: true, render: (l) => duracao(l.maximo) },
    ];
    corpo = aprovados.length === 0 ? <Card><EmptyState titulo="Nenhum documento aprovado no período" /></Card> : (
      <div className="flex flex-col gap-4">
        <Card><CardHeader titulo="Por tipo de documento" /><Tabela colunas={colunasTempo('Documento')} linhas={tempoAteAprovar(aprovados, porTipoDocumento)} chave="grupo" /></Card>
        <Card><CardHeader titulo="Por professor que aprovou" /><Tabela colunas={colunasTempo('Professor')} linhas={tempoAteAprovar(aprovados, porAprovador)} chave="grupo" /></Card>
        <p className="text-xs text-texto-suave">Mediana: metade dos documentos foi aprovada em até esse tempo (menos afetada por um caso muito demorado).</p>
      </div>
    );
  }

  if (dados && modo === 'anamneses') {
    const tipos = anamnesesPorTipo(docs);
    const inativas = docs.filter((d) => d.documento === 'ANAMNESE' && d.situacao === 'INATIVO');
    total = tipos.reduce((t, l) => t + l.total, 0);
    corpo = total === 0 ? <Card><EmptyState titulo="Nenhuma anamnese no período" /></Card> : (
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader titulo="Por tipo" />
          <Tabela
            colunas={[
              { titulo: 'Tipo', render: (l) => <span className="font-medium">{l.tipo}</span> },
              { titulo: 'Rascunho', direita: true, render: (l) => l.RASCUNHO },
              { titulo: 'Aguardando', direita: true, render: (l) => l.AGUARDANDO_APROVACAO },
              { titulo: 'Aprovadas', direita: true, render: (l) => l.APROVADO },
              { titulo: 'Inativadas', direita: true, render: (l) => l.INATIVO },
              { titulo: 'Total', direita: true, render: (l) => <strong>{l.total}</strong> },
            ]}
            linhas={tipos}
            chave="tipo"
          />
        </Card>
        <Card>
          <CardHeader titulo="Inativadas" descricao="O motivo fica na própria anamnese (abrir para ver)." />
          {inativas.length === 0 ? <EmptyState titulo="Nenhuma anamnese inativada no período" /> : (
            <Tabela
              colunas={[
                { titulo: 'Paciente', render: (d) => <span className="font-medium">{d.paciente}</span> },
                { titulo: 'Tipo', render: (d) => rotulo(TIPO_FORMULARIO, d.tipo_formulario) },
                { titulo: 'Criada por', render: (d) => nomeCurto(d.criado_por) },
                { titulo: 'Criada em', render: (d) => data(d.data_hora_criacao) },
              ]}
              linhas={inativas}
              chave="id"
              onLinha={(d) => navegar(destino(d))}
            />
          )}
        </Card>
      </div>
    );
  }

  if (dados && modo === 'sem-evolucao') {
    const lista = filtrarPorTexto(dados.sem_evolucao, busca, (a) => [a.paciente, a.cod_prontuario, a.professor_responsavel, a.alunos]);
    total = lista.length;
    const selo = (a) => (a.situacao_evolucao ? <Badge tom="neutro">Evolução em rascunho</Badge> : <Badge tom="perigo">Sem evolução</Badge>);
    corpo = lista.length === 0 ? <Card><EmptyState titulo="Todas as evoluções do período foram enviadas" /></Card> : (
      <VisaoRegistros
        visao={visao}
        colunas={[
          { titulo: 'Data', render: (a) => <span className="tabular-nums">{dataHora(a.data_hora_agendada)}</span> },
          { titulo: 'Paciente', render: (a) => (<><span className="block font-medium">{a.paciente}</span><span className="text-xs text-texto-suave">Pront. {prontuario(a.cod_prontuario)}</span></>) },
          { titulo: 'Atendimento', render: (a) => <Badge tom={SITUACAO_ATENDIMENTO[a.situacao]?.tom}>{SITUACAO_ATENDIMENTO[a.situacao]?.rotulo}</Badge> },
          { titulo: 'Equipe', render: (a) => [a.professor_responsavel && nomeCurto(a.professor_responsavel), a.alunos].filter(Boolean).join(' · ') || '—' },
          { titulo: 'Evolução', render: selo },
          { titulo: 'Há', direita: true, render: (a) => <span className="font-semibold tabular-nums">{a.dias} dias</span> },
        ]}
        linhas={lista}
        chave="id_atendimento"
        onLinha={(a) => navegar(`/atendimentos/${a.id_atendimento}`)}
        render={(a) => (
          <>
            <span className="flex items-start justify-between gap-2"><span className="font-medium">{a.paciente}</span>{selo(a)}</span>
            <span className="mt-1 block text-sm text-texto-suave">{dataHora(a.data_hora_agendada)} · há {a.dias} dias · {a.alunos || 'sem aluno'}</span>
          </>
        )}
      />
    );
  }

  return (
    <>
      <p className="mb-3 text-sm text-texto-suave">{DESCRICOES[modo]}</p>
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Paciente, autor ou professor"
        temFiltro={Boolean(busca)}
        onLimpar={() => setBusca('')}
        resumo={periodoValido ? textoResumo(dados ? total : undefined, 'registro', 'registros', consulta.isFetching) : undefined}
        visao={modo === 'pendencias' || modo === 'sem-evolucao' ? visao : undefined}
        onVisao={modo === 'pendencias' || modo === 'sem-evolucao' ? setVisao : undefined}
      >
        {filtroPeriodo}
      </BarraFiltros>
      {!periodoValido && <Card><EmptyState titulo="Período inválido" descricao="A data final precisa ser igual ou depois da inicial." /></Card>}
      {periodoValido && consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {periodoValido && corpo}
    </>
  );
}
