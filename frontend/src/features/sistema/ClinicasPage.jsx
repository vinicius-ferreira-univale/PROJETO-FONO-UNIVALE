import { useState } from 'react';
import {
  AcoesLinha, Alert, Badge, BarraFiltros, Button, Card, Cartoes, Checkbox, Confirmar, Detalhes, EmptyState, Field, Icone, Input,
  LoadingState, Modal, Page, PageHeader, Select, Tabela, textoResumo, useToast, useVisaoLista,
} from '../../components/ui';
import { SITUACAO_CADASTRO, opcoes } from '../../lib/dominio';
import { filtrarPorTexto } from '../../lib/busca';
import { plural } from '../../lib/format';
import { useClinicas, useDefinirExamesClinica, useExames, useSalvarClinica } from './api';

/** Etiquetas com os exames da clínica. */
function ChipsExames({ exames }) {
  if (!exames.length) return <span className="text-sm text-texto-suave">Nenhum exame vinculado</span>;
  return (
    <span className="flex flex-wrap gap-1.5">
      {exames.map((e) => (
        <span key={e.id_exame} className="inline-flex items-center gap-1 rounded-lg border border-alerta/30 bg-alerta-suave px-2 py-0.5 text-xs font-medium text-alerta">
          {e.exame}
        </span>
      ))}
    </span>
  );
}

/** catalogo: exames cadastrados (null = migração 003 ainda não executada). vinculados: ids dos exames da clínica. */
function FormClinica({ clinica, catalogo, vinculados = [], onFechar }) {
  const [nome, setNome] = useState(clinica?.clinica || '');
  const [ativa, setAtiva] = useState(clinica ? clinica.situacao === 'ATIVO' : true);
  const [erro, setErro] = useState(null);
  const [exames, setExames] = useState(vinculados);
  const salvar = useSalvarClinica();
  const definirExames = useDefinirExamesClinica();
  const toast = useToast();
  // Ativos + os já vinculados (mesmo que inativos, para poder desmarcar).
  const opcoesExames = (catalogo || []).filter((e) => e.situacao === 'ATIVO' || vinculados.includes(e.id_exame));
  const mudouExames = exames.length !== vinculados.length || exames.some((id) => !vinculados.includes(id));
  const alternarExame = (id) => setExames((lista) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]));

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    const dados = { clinica: nome };
    if (clinica) dados.situacao = ativa ? 'ATIVO' : 'INATIVO';
    try {
      const r = await salvar.mutateAsync({ id: clinica?.id_clinica, dados });
      if (catalogo && mudouExames) await definirExames.mutateAsync({ idClinica: r.data.id_clinica, exames });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      setErro(e);
    }
  }

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={clinica ? 'Editar clínica' : 'Nova clínica'}
      tamanho="sm"
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-clinica" carregando={salvar.isPending || definirExames.isPending}>Salvar</Button></>)}
    >
      <form id="form-clinica" onSubmit={enviar} className="flex flex-col gap-4">
        {erro && !erro.porCampo?.clinica && <Alert tom="perigo">{erro.message}</Alert>}
        <Field rotulo="Nome da clínica" obrigatorio erro={erro?.porCampo?.clinica} ajuda="Ex.: Voz, Linguagem Infantil, Motricidade Orofacial.">
          <Input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={50} autoFocus />
        </Field>
        {clinica && (
          <Checkbox rotulo="Ativa (aparece ao agendar)" checked={ativa} onChange={(e) => setAtiva(e.target.checked)} />
        )}
        {catalogo && (
          <fieldset className="rounded-xl border border-borda p-3">
            <legend className="px-1 text-sm font-medium">Exames oferecidos</legend>
            {opcoesExames.length === 0 ? (
              <p className="text-sm text-texto-suave">Nenhum exame cadastrado. Cadastre em Exames.</p>
            ) : (
              <div className="grid gap-x-4 sm:grid-cols-2">
                {opcoesExames.map((e) => (
                  <Checkbox key={e.id_exame} rotulo={e.exame} checked={exames.includes(e.id_exame)} onChange={() => alternarExame(e.id_exame)} />
                ))}
              </div>
            )}
          </fieldset>
        )}
      </form>
    </Modal>
  );
}

/** Liga/desliga a clínica (lixeira = inativar, ADR-19). */
function MudarSituacao({ clinica, onFechar }) {
  const salvar = useSalvarClinica();
  const toast = useToast();
  const inativar = clinica.situacao === 'ATIVO';
  async function confirmar() {
    try {
      const r = await salvar.mutateAsync({ id: clinica.id_clinica, dados: { situacao: inativar ? 'INATIVO' : 'ATIVO' } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Confirmar
      titulo={inativar ? `Inativar a clínica ${clinica.clinica}?` : `Reativar a clínica ${clinica.clinica}?`}
      mensagem={inativar
        ? 'Ela deixa de aparecer ao agendar. Os atendimentos antigos continuam com ela, e você pode reativar quando quiser.'
        : 'Ela volta a aparecer ao agendar.'}
      rotuloConfirmar={inativar ? 'Inativar' : 'Reativar'}
      perigo={inativar}
      carregando={salvar.isPending}
      onConfirmar={confirmar}
      onFechar={onFechar}
    />
  );
}

/** Cadastro de clínicas (RF49). Inativar tira a clínica da agenda; atendimentos antigos continuam com ela. */
export default function ClinicasPage() {
  const consulta = useClinicas();
  const examesConsulta = useExames();
  const catalogo = examesConsulta.data?.exames || null;
  const examesDa = (c) => (examesConsulta.data?.vinculos || [])
    .filter((v) => v.id_clinica === c.id_clinica).map((v) => ({ id_exame: v.id_exame, exame: v.exame }));
  const [janela, setJanela] = useState(null); // { tipo: 'nova' | 'ver' | 'editar' | 'situacao', clinica? }
  const todos = consulta.data || [];
  const [busca, setBusca] = useState('');
  const [situacaoFiltro, setSituacaoFiltro] = useState('');
  const [visao, setVisao] = useVisaoLista('clinicas');
  const lista = filtrarPorTexto(todos, busca, (c) => [c.clinica]) .filter((x) => !situacaoFiltro || x.situacao === situacaoFiltro);
  const temFiltro = Boolean(busca || situacaoFiltro);
  const fechar = () => setJanela(null);

  const acoes = (c) => (
    <AcoesLinha
      nome={c.clinica}
      onVer={() => setJanela({ tipo: 'ver', clinica: c })}
      onEditar={() => setJanela({ tipo: 'editar', clinica: c })}
      onInativar={c.situacao === 'ATIVO' ? () => setJanela({ tipo: 'situacao', clinica: c }) : undefined}
      onReativar={c.situacao !== 'ATIVO' ? () => setJanela({ tipo: 'situacao', clinica: c }) : undefined}
    />
  );
  const situacao = (c) => <Badge tom={SITUACAO_CADASTRO[c.situacao]?.tom}>{SITUACAO_CADASTRO[c.situacao]?.rotulo}</Badge>;
  const colunas = [
    { titulo: 'Clínica', render: (c) => <span className="font-medium">{c.clinica}</span> },
    ...(catalogo ? [{ titulo: 'Exames', render: (c) => <ChipsExames exames={examesDa(c)} /> }] : []),
    { titulo: 'Atendimentos', render: (c) => c.atendimentos, direita: true },
    { titulo: 'Situação', render: situacao },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-36' },
  ];

  return (
    <Page>
      <PageHeader
        titulo="Clínicas"
        descricao="As clínicas que podem ser escolhidas ao agendar, com os exames que cada uma oferece."
        acoes={<Button onClick={() => setJanela({ tipo: 'nova' })}><Icone nome="adicionar" /> Nova clínica</Button>}
      />
      {examesConsulta.isError && (
        <Alert tom="alerta" titulo="Exames ainda indisponíveis" className="mb-4">
          {examesConsulta.error.message} (migração 003 do banco).
        </Alert>
      )}
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar clínica pelo nome…"
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(''); setSituacaoFiltro(''); }}
        resumo={consulta.isSuccess ? textoResumo(lista.length, 'clínica', 'clínicas') : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Todas as situações" value={situacaoFiltro} onChange={(e) => setSituacaoFiltro(e.target.value)} opcoes={opcoes(SITUACAO_CADASTRO)} className="h-10 sm:w-48" />
      </BarraFiltros>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && temFiltro && <Card><EmptyState titulo="Nada encontrado" descricao="Confira a busca ou limpe os filtros." /></Card>}
      {consulta.isSuccess && todos.length === 0 && <Card><EmptyState titulo="Nenhuma clínica cadastrada" /></Card>}
      {lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden md:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_clinica" onLinha={(c) => setJanela({ tipo: 'ver', clinica: c })} />
          </div>
          <div className={visao === 'lista' ? 'md:hidden' : ''}>
            <Cartoes
              linhas={lista}
              chave="id_clinica"
              onLinha={(c) => setJanela({ tipo: 'ver', clinica: c })}
              acoes={acoes}
              render={(c) => (
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block font-medium">{c.clinica}</span>
                    <span className="mt-0.5 block text-sm text-texto-suave">{plural(c.atendimentos, 'atendimento')}</span>
                    {catalogo && <span className="mt-2 block"><ChipsExames exames={examesDa(c)} /></span>}
                  </span>
                  {situacao(c)}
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
          titulo={janela.clinica.clinica}
          tamanho="sm"
          rodape={(<><Button variante="secundaria" onClick={fechar}>Fechar</Button><Button onClick={() => setJanela({ tipo: 'editar', clinica: janela.clinica })}><Icone nome="editar" /> Editar</Button></>)}
        >
          <Detalhes itens={[
            { rotulo: 'Clínica', valor: janela.clinica.clinica },
            { rotulo: 'Situação', valor: situacao(janela.clinica) },
            { rotulo: 'Atendimentos', valor: plural(janela.clinica.atendimentos, 'atendimento') },
            ...(catalogo ? [{ rotulo: 'Exames oferecidos', valor: <ChipsExames exames={examesDa(janela.clinica)} />, largo: true }] : []),
          ]}
          />
        </Modal>
      )}
      {(janela?.tipo === 'nova' || janela?.tipo === 'editar') && (
        <FormClinica
          clinica={janela.clinica || null}
          catalogo={catalogo}
          vinculados={janela.clinica ? examesDa(janela.clinica).map((e) => e.id_exame) : []}
          onFechar={fechar}
        />
      )}
      {janela?.tipo === 'situacao' && <MudarSituacao clinica={janela.clinica} onFechar={fechar} />}
    </Page>
  );
}
