import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  AcoesLinha, Alert, AlternarVisao, Badge, BarraFiltros, Button, Card, Cartoes, EmptyState, Icone, LoadingState, Modal, Page, PageHeader,
  Paginacao, ResumoLista, Select, Tabela, useVisaoLista,
} from '../../components/ui';
import { SITUACAO_PACIENTE, opcoes } from '../../lib/dominio';
import { data, idade, nomeCurto, texto } from '../../lib/format';
import { useAtrasado } from '../../lib/useAtrasado';
import { useSessao } from '../auth/sessao';
import { usePaciente, usePacientes } from './api';
import { PacienteForm } from './PacienteForm';

/** Lápis da lista: carrega a ficha completa antes do formulário (a lista não traz todos os campos; salvar com campos vazios os apagaria). */
function EditarDaLista({ idPaciente, onFechar }) {
  const consulta = usePaciente(idPaciente);
  if (consulta.data) return <PacienteForm aberto paciente={consulta.data} onFechar={onFechar} />;
  return (
    <Modal aberto onFechar={onFechar} titulo="Editar paciente" tamanho="sm">
      {consulta.isError ? <Alert tom="perigo">{consulta.error.message}</Alert> : <LoadingState />}
    </Modal>
  );
}

function Situacao({ valor }) {
  const info = SITUACAO_PACIENTE[valor];
  return <Badge tom={info?.tom}>{info?.rotulo ?? valor}</Badge>;
}

export default function PacientesPage() {
  const navegar = useNavigate();
  const { pode } = useSessao();
  // Filtros na URL: dá para voltar, recarregar e compartilhar a busca.
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState(params.get('busca') || '');
  const buscaAtrasada = useAtrasado(busca.trim());
  const situacao = params.get('situacao') || '';
  const pagina = Number(params.get('pagina')) || 1;
  const [visao, setVisao] = useVisaoLista('pacientes');
  const [novoAberto, setNovoAberto] = useState(() => Boolean(params.get('novo'))); // ?novo=1 vem do dashboard

  const consulta = usePacientes({ busca: buscaAtrasada || undefined, situacao: situacao || undefined, pagina, porPagina: 20 });
  const lista = consulta.data?.data || [];
  const meta = consulta.data?.meta;

  function mudar(chave, valor) {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor); else novos.delete(chave);
    if (chave !== 'pagina') novos.delete('pagina');
    setParams(novos, { replace: true });
  }

  function aoBuscar(valor) {
    setBusca(valor);
    mudar('busca', valor.trim());
  }

  const abrir = (p) => navegar(`/pacientes/${p.id_paciente}`);
  const [editando, setEditando] = useState(null);
  // Sem lixeira: paciente nunca é apagado (histórico clínico, LGPD); alta/arquivamento ficam na ficha (ADR-19).
  const acoes = (p) => (
    <AcoesLinha
      nome={p.nome_completo}
      onVer={() => abrir(p)}
      onEditar={pode('PACIENTE_CADASTRAR') ? () => setEditando(p.id_paciente) : undefined}
    />
  );
  const temFiltro = Boolean(busca || situacao);

  const colunas = [
    {
      titulo: 'Paciente',
      render: (p) => (
        <div>
          <p className="font-medium">{p.nome_completo}</p>
          <p className="text-xs text-texto-suave">{p.data_nascimento ? `${data(p.data_nascimento)} · ${idade(p.data_nascimento)}` : 'Nascimento não informado'}</p>
        </div>
      ),
    },
    { titulo: 'Prontuário', render: (p) => <span className="tabular-nums">{p.cod_prontuario}</span> },
    { titulo: 'Local físico', render: (p) => <span className="text-sm text-texto-suave">{texto(p.local_fisico_prontuario)}</span>, className: 'hidden xl:table-cell' },
    { titulo: 'Aluno responsável', render: (p) => texto(p.aluno_responsavel && nomeCurto(p.aluno_responsavel)) },
    { titulo: 'Situação', render: (p) => <Situacao valor={p.situacao} /> },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-28' },
  ];

  const cartao = (p) => (
    <div className="flex flex-col gap-1">
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium">{p.nome_completo}</p>
        <Situacao valor={p.situacao} />
      </div>
      <p className="text-sm text-texto-suave">
        Pront. <span className="tabular-nums">{p.cod_prontuario}</span>
        {p.data_nascimento && ` · ${idade(p.data_nascimento)}`}
      </p>
      {p.aluno_responsavel && <p className="text-sm text-texto-suave">Aluno: {nomeCurto(p.aluno_responsavel)}</p>}
    </div>
  );

  return (
    <Page largura="larga">
      <PageHeader
        titulo="Pacientes"
        descricao="Busque por nome, prontuário, CPF ou cartão do SUS."
        acoes={pode('PACIENTE_CADASTRAR') && <Button onClick={() => setNovoAberto(true)}><Icone nome="adicionar" /> Novo paciente</Button>}
      />

      <BarraFiltros
        busca={busca}
        onBusca={aoBuscar}
        placeholder="Nome, prontuário, CPF ou CNS"
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(''); setParams({}, { replace: true }); }}
      >
        <Select
          aria-label="Situação"
          vazio="Todas as situações"
          opcoes={opcoes(SITUACAO_PACIENTE)}
          value={situacao}
          onChange={(e) => mudar('situacao', e.target.value)}
          className="sm:w-56"
        />
      </BarraFiltros>

      <ResumoLista total={meta?.total} singular="paciente" plural="pacientes" carregando={consulta.isFetching}>
        <AlternarVisao visao={visao} onMudar={setVisao} />
      </ResumoLista>

      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar os pacientes">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && (
        <Card>
          <EmptyState
            titulo={temFiltro ? 'Nenhum paciente encontrado' : 'Nenhum paciente cadastrado'}
            descricao={temFiltro ? 'Confira a busca ou limpe os filtros.' : 'Cadastre o primeiro paciente.'}
            acao={pode('PACIENTE_CADASTRAR') && !temFiltro && <Button tamanho="sm" onClick={() => setNovoAberto(true)}>Novo paciente</Button>}
          />
        </Card>
      )}
      {lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden lg:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_paciente" onLinha={abrir} />
          </div>
          <div className={visao === 'lista' ? 'lg:hidden' : ''}>
            <Cartoes linhas={lista} chave="id_paciente" onLinha={abrir} acoes={acoes} render={cartao} />
          </div>
          <Paginacao meta={meta} onPagina={(p) => mudar('pagina', String(p))} />
        </>
      )}

      {editando && <EditarDaLista idPaciente={editando} onFechar={() => setEditando(null)} />}
      {novoAberto && (
        <PacienteForm aberto onFechar={() => setNovoAberto(false)} aoSalvar={(p) => navegar(`/pacientes/${p.id_paciente}`)} />
      )}
    </Page>
  );
}
