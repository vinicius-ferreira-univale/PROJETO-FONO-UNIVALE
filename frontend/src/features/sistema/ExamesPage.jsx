import { useState } from 'react';
import {
  AcoesLinha, Alert, Badge, BarraFiltros, Button, Card, Cartoes, Checkbox, Confirmar, Detalhes, EmptyState, Field, Icone, Input,
  LoadingState, Modal, Page, PageHeader, Select, Tabela, Textarea, textoResumo, useToast, useVisaoLista,
} from '../../components/ui';
import { SITUACAO_CADASTRO, opcoes } from '../../lib/dominio';
import { filtrarPorTexto } from '../../lib/busca';
import { useExames, useSalvarExame } from './api';

function FormExame({ exame, onFechar }) {
  const [dados, setDados] = useState({ exame: exame?.exame || '', descricao: exame?.descricao || '', ativo: exame ? exame.situacao === 'ATIVO' : true });
  const [erro, setErro] = useState(null);
  const salvar = useSalvarExame();
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    const corpo = { exame: dados.exame, descricao: dados.descricao };
    if (exame) corpo.situacao = dados.ativo ? 'ATIVO' : 'INATIVO';
    try {
      const r = await salvar.mutateAsync({ id: exame?.id_exame, dados: corpo });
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
      titulo={exame ? 'Editar exame' : 'Novo exame'}
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button type="submit" form="form-exame" carregando={salvar.isPending}>Salvar</Button></>)}
    >
      <form id="form-exame" onSubmit={enviar} className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        <Field rotulo="Exame" obrigatorio erro={porCampo.exame} ajuda="Ex.: Avaliação Miofuncional Orofacial, Análise Acústica da Voz.">
          <Input value={dados.exame} onChange={(e) => setDados({ ...dados, exame: e.target.value })} maxLength={100} autoFocus />
        </Field>
        <Field rotulo="Descrição" ajuda="Opcional. Protocolo ou observação para os alunos." erro={porCampo.descricao}>
          <Textarea rows={3} value={dados.descricao} onChange={(e) => setDados({ ...dados, descricao: e.target.value })} maxLength={500} />
        </Field>
        {exame && <Checkbox rotulo="Ativo (aparece para vincular às clínicas)" checked={dados.ativo} onChange={(e) => setDados({ ...dados, ativo: e.target.checked })} />}
        <p className="text-sm text-texto-suave">Para dizer quais clínicas oferecem este exame, edite a clínica em <strong className="text-texto">Clínicas</strong>.</p>
      </form>
    </Modal>
  );
}

function MudarSituacao({ exame, onFechar }) {
  const salvar = useSalvarExame();
  const toast = useToast();
  const inativar = exame.situacao === 'ATIVO';
  async function confirmar() {
    try {
      const r = await salvar.mutateAsync({ id: exame.id_exame, dados: { situacao: inativar ? 'INATIVO' : 'ATIVO' } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Confirmar
      titulo={inativar ? `Inativar o exame ${exame.exame}?` : `Reativar o exame ${exame.exame}?`}
      mensagem={inativar ? 'Ele deixa de aparecer para vincular às clínicas. Os vínculos atuais continuam, e você pode reativar quando quiser.' : 'Ele volta a aparecer para vincular às clínicas.'}
      rotuloConfirmar={inativar ? 'Inativar' : 'Reativar'}
      perigo={inativar}
      carregando={salvar.isPending}
      onConfirmar={confirmar}
      onFechar={onFechar}
    />
  );
}

const ChipsClinicas = ({ clinicas }) => (clinicas.length ? (
  <span className="flex flex-wrap gap-1.5">
    {clinicas.map((c) => <Badge key={c.id_clinica} tom="primaria">{c.clinica}</Badge>)}
  </span>
) : <span className="text-sm text-texto-suave">Nenhuma clínica</span>);

/** Catálogo de exames (ADR-20). O vínculo com as clínicas é feito na tela de Clínicas. */
export default function ExamesPage() {
  const consulta = useExames();
  const [janela, setJanela] = useState(null); // { tipo: 'novo' | 'ver' | 'editar' | 'situacao', exame? }
  const todos = consulta.data?.exames || [];
  const [busca, setBusca] = useState('');
  const [situacaoFiltro, setSituacaoFiltro] = useState('');
  const [visao, setVisao] = useVisaoLista('exames');
  const lista = filtrarPorTexto(todos, busca, (e) => [e.exame, e.descricao, ...e.clinicas.map((c) => c.clinica)]) .filter((x) => !situacaoFiltro || x.situacao === situacaoFiltro);
  const temFiltro = Boolean(busca || situacaoFiltro);
  const fechar = () => setJanela(null);

  const situacao = (e) => <Badge tom={SITUACAO_CADASTRO[e.situacao]?.tom}>{SITUACAO_CADASTRO[e.situacao]?.rotulo}</Badge>;
  const acoes = (e) => (
    <AcoesLinha
      nome={e.exame}
      onVer={() => setJanela({ tipo: 'ver', exame: e })}
      onEditar={() => setJanela({ tipo: 'editar', exame: e })}
      onInativar={e.situacao === 'ATIVO' ? () => setJanela({ tipo: 'situacao', exame: e }) : undefined}
      onReativar={e.situacao !== 'ATIVO' ? () => setJanela({ tipo: 'situacao', exame: e }) : undefined}
    />
  );
  const colunas = [
    { titulo: 'Exame', render: (e) => <span className="font-medium">{e.exame}</span> },
    { titulo: 'Clínicas', render: (e) => <ChipsClinicas clinicas={e.clinicas} /> },
    { titulo: 'Situação', render: situacao },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-36' },
  ];

  return (
    <Page>
      <PageHeader
        titulo="Exames"
        descricao="Avaliações e testes da clínica-escola. Cada clínica escolhe, no cadastro dela, os exames que oferece."
        acoes={!consulta.isError && <Button onClick={() => setJanela({ tipo: 'novo' })}><Icone nome="adicionar" /> Novo exame</Button>}
      />
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar exame ou clínica…"
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(''); setSituacaoFiltro(''); }}
        resumo={consulta.isSuccess ? textoResumo(lista.length, 'exame', 'exames') : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Todas as situações" value={situacaoFiltro} onChange={(e) => setSituacaoFiltro(e.target.value)} opcoes={opcoes(SITUACAO_CADASTRO)} className="h-10 sm:w-48" />
      </BarraFiltros>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="alerta" titulo="Exames ainda indisponíveis">{consulta.error.message} (migração 003 do banco).</Alert>}
      {consulta.isSuccess && lista.length === 0 && temFiltro && <Card><EmptyState titulo="Nada encontrado" descricao="Confira a busca ou limpe os filtros." /></Card>}
      {consulta.isSuccess && todos.length === 0 && <Card><EmptyState titulo="Nenhum exame cadastrado" descricao='Comece por "Avaliação Miofuncional Orofacial".' /></Card>}
      {lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden md:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_exame" onLinha={(e) => setJanela({ tipo: 'ver', exame: e })} />
          </div>
          <div className={visao === 'lista' ? 'md:hidden' : ''}>
            <Cartoes
              linhas={lista}
              chave="id_exame"
              onLinha={(e) => setJanela({ tipo: 'ver', exame: e })}
              acoes={acoes}
              render={(e) => (
                <>
                  <span className="flex items-start justify-between gap-2"><span className="font-medium">{e.exame}</span>{situacao(e)}</span>
                  <span className="mt-2 block"><ChipsClinicas clinicas={e.clinicas} /></span>
                </>
              )}
            />
          </div>
        </>
      )}
      {janela?.tipo === 'ver' && (
        <Modal
          aberto
          onFechar={fechar}
          titulo={janela.exame.exame}
          rodape={(<><Button variante="secundaria" onClick={fechar}>Fechar</Button><Button onClick={() => setJanela({ tipo: 'editar', exame: janela.exame })}><Icone nome="editar" /> Editar</Button></>)}
        >
          <Detalhes itens={[
            { rotulo: 'Exame', valor: janela.exame.exame },
            { rotulo: 'Situação', valor: situacao(janela.exame) },
            { rotulo: 'Descrição', valor: janela.exame.descricao, largo: true },
            { rotulo: 'Clínicas que oferecem', valor: <ChipsClinicas clinicas={janela.exame.clinicas} />, largo: true },
          ]}
          />
        </Modal>
      )}
      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && <FormExame exame={janela.exame || null} onFechar={fechar} />}
      {janela?.tipo === 'situacao' && <MudarSituacao exame={janela.exame} onFechar={fechar} />}
    </Page>
  );
}
