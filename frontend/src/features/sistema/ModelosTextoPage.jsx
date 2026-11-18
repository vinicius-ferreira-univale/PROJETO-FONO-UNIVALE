import { useState } from 'react';
import {
  AcoesLinha, Alert, Badge, BarraFiltros, Button, Card, Cartoes, Checkbox, Confirmar, Detalhes, EmptyState, Field, Icone, Input,
  LoadingState, Modal, Page, PageHeader, Select, Tabela, Textarea, textoResumo, useToast, useVisaoLista,
} from '../../components/ui';
import { SITUACAO_CADASTRO, opcoes } from '../../lib/dominio';
import { filtrarPorTexto } from '../../lib/busca';
import { useModelosTexto, useSalvarModeloTexto } from './api';

function FormModelo({ modelo, proximaOrdem, onFechar }) {
  const [dados, setDados] = useState({
    nome_botao: modelo?.nome_botao || '',
    texto: modelo?.texto || '',
    ordem: modelo?.ordem ?? proximaOrdem,
    ativo: modelo ? modelo.situacao === 'ATIVO' : true,
  });
  const [erro, setErro] = useState(null);
  const salvar = useSalvarModeloTexto();
  const toast = useToast();
  const porCampo = erro?.porCampo || {};

  async function enviar() {
    setErro(null);
    const corpo = { nome_botao: dados.nome_botao, texto: dados.texto, ordem: Number(dados.ordem) || 0 };
    if (modelo) corpo.situacao = dados.ativo ? 'ATIVO' : 'INATIVO';
    try {
      const r = await salvar.mutateAsync({ id: modelo?.id_modelo_texto, dados: corpo });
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
      titulo={modelo ? 'Editar modelo de texto' : 'Novo modelo de texto'}
      rodape={(<><Button variante="secundaria" onClick={onFechar}>Cancelar</Button><Button onClick={enviar} carregando={salvar.isPending}>Salvar</Button></>)}
    >
      <div className="flex flex-col gap-4">
        {erro && !Object.keys(porCampo).length && <Alert tom="perigo">{erro.message}</Alert>}
        <div className="grid grid-cols-[1fr_6rem] gap-3">
          <Field rotulo="Nome do botão" obrigatorio erro={porCampo.nome_botao} ajuda="Aparece no botão. Ex.: FALTOU">
            <Input value={dados.nome_botao} onChange={(e) => setDados({ ...dados, nome_botao: e.target.value })} maxLength={50} />
          </Field>
          <Field rotulo="Ordem" erro={porCampo.ordem}>
            <Input type="number" inputMode="numeric" min={0} value={dados.ordem} onChange={(e) => setDados({ ...dados, ordem: e.target.value })} />
          </Field>
        </div>
        <Field rotulo="Texto" obrigatorio erro={porCampo.texto} ajuda="É inserido na evolução onde estiver o cursor.">
          <Textarea rows={5} value={dados.texto} onChange={(e) => setDados({ ...dados, texto: e.target.value })} />
        </Field>
        {modelo && (
          <Checkbox rotulo="Ativo (aparece na tela da evolução)" checked={dados.ativo} onChange={(e) => setDados({ ...dados, ativo: e.target.checked })} />
        )}
      </div>
    </Modal>
  );
}

/** Liga/desliga o modelo (lixeira = inativar, ADR-19). */
function MudarSituacao({ modelo, onFechar }) {
  const salvar = useSalvarModeloTexto();
  const toast = useToast();
  const inativar = modelo.situacao === 'ATIVO';
  async function confirmar() {
    try {
      const r = await salvar.mutateAsync({ id: modelo.id_modelo_texto, dados: { situacao: inativar ? 'INATIVO' : 'ATIVO' } });
      toast.sucesso(r.message);
      onFechar();
    } catch (e) {
      toast.erro(e.message);
    }
  }
  return (
    <Confirmar
      titulo={inativar ? `Inativar o modelo "${modelo.nome_botao}"?` : `Reativar o modelo "${modelo.nome_botao}"?`}
      mensagem={inativar ? 'O botão deixa de aparecer na tela da evolução. Você pode reativar quando quiser.' : 'O botão volta a aparecer na tela da evolução.'}
      rotuloConfirmar={inativar ? 'Inativar' : 'Reativar'}
      perigo={inativar}
      carregando={salvar.isPending}
      onConfirmar={confirmar}
      onFechar={onFechar}
    />
  );
}

const Chip = ({ children }) => (
  <span className="inline-flex rounded-lg border border-primaria/40 bg-primaria-suave px-3 py-1 text-sm font-medium text-primaria">{children}</span>
);

export default function ModelosTextoPage() {
  const consulta = useModelosTexto(true);
  const [janela, setJanela] = useState(null); // { tipo: 'novo' | 'ver' | 'editar' | 'situacao', modelo? }
  const todos = consulta.data || [];
  const [busca, setBusca] = useState('');
  const [situacaoFiltro, setSituacaoFiltro] = useState('');
  const [visao, setVisao] = useVisaoLista('modelos-texto');
  const lista = filtrarPorTexto(todos, busca, (m) => [m.nome_botao, m.texto]) .filter((x) => !situacaoFiltro || x.situacao === situacaoFiltro);
  const temFiltro = Boolean(busca || situacaoFiltro);
  const proximaOrdem = lista.reduce((max, m) => Math.max(max, m.ordem), 0) + 1;
  const fechar = () => setJanela(null);

  const situacao = (m) => <Badge tom={SITUACAO_CADASTRO[m.situacao]?.tom}>{SITUACAO_CADASTRO[m.situacao]?.rotulo}</Badge>;
  const acoes = (m) => (
    <AcoesLinha
      nome={m.nome_botao}
      onVer={() => setJanela({ tipo: 'ver', modelo: m })}
      onEditar={() => setJanela({ tipo: 'editar', modelo: m })}
      onInativar={m.situacao === 'ATIVO' ? () => setJanela({ tipo: 'situacao', modelo: m }) : undefined}
      onReativar={m.situacao !== 'ATIVO' ? () => setJanela({ tipo: 'situacao', modelo: m }) : undefined}
    />
  );
  const colunas = [
    { titulo: 'Ordem', render: (m) => m.ordem, className: 'w-20 tabular-nums text-texto-suave' },
    { titulo: 'Botão', render: (m) => <Chip>{m.nome_botao}</Chip> },
    { titulo: 'Texto', render: (m) => <span className="line-clamp-2 text-sm text-texto-suave">{m.texto}</span> },
    { titulo: 'Situação', render: situacao },
    { titulo: 'Ações', render: acoes, direita: true, className: 'w-36' },
  ];

  return (
    <Page largura="larga">
      <PageHeader
        titulo="Modelos de texto"
        descricao="Textos-padrão que viram botões na tela da evolução, na ordem abaixo."
        acoes={<Button onClick={() => setJanela({ tipo: 'novo' })}><Icone nome="adicionar" /> Novo modelo</Button>}
      />
      <BarraFiltros
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar no botão ou no texto…"
        temFiltro={temFiltro}
        onLimpar={() => { setBusca(''); setSituacaoFiltro(''); }}
        resumo={consulta.isSuccess ? textoResumo(lista.length, 'modelo', 'modelos') : undefined}
        visao={visao}
        onVisao={setVisao}
      >
        <Select aria-label="Situação" vazio="Todas as situações" value={situacaoFiltro} onChange={(e) => setSituacaoFiltro(e.target.value)} opcoes={opcoes(SITUACAO_CADASTRO)} className="h-10 sm:w-48" />
      </BarraFiltros>
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && temFiltro && <Card><EmptyState titulo="Nada encontrado" descricao="Confira a busca ou limpe os filtros." /></Card>}
      {consulta.isSuccess && todos.length === 0 && (
        <Card><EmptyState titulo="Nenhum modelo cadastrado" descricao='Comece por "FALTOU" e "CANCELADO".' /></Card>
      )}
      {lista.length > 0 && (
        <>
          <div className={visao === 'lista' ? 'hidden md:block' : 'hidden'}>
            <Tabela colunas={colunas} linhas={lista} chave="id_modelo_texto" onLinha={(m) => setJanela({ tipo: 'ver', modelo: m })} />
          </div>
          <div className={visao === 'lista' ? 'md:hidden' : ''}>
            <Cartoes
              linhas={lista}
              chave="id_modelo_texto"
              onLinha={(m) => setJanela({ tipo: 'ver', modelo: m })}
              acoes={acoes}
              render={(m) => (
                <>
                  <span className="flex items-start justify-between gap-2"><Chip>{m.nome_botao}</Chip>{situacao(m)}</span>
                  <span className="mt-2 block line-clamp-2 text-sm text-texto-suave">{m.texto}</span>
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
          titulo={janela.modelo.nome_botao}
          rodape={(<><Button variante="secundaria" onClick={fechar}>Fechar</Button><Button onClick={() => setJanela({ tipo: 'editar', modelo: janela.modelo })}><Icone nome="editar" /> Editar</Button></>)}
        >
          <Detalhes itens={[
            { rotulo: 'Botão', valor: <Chip>{janela.modelo.nome_botao}</Chip> },
            { rotulo: 'Situação', valor: situacao(janela.modelo) },
            { rotulo: 'Ordem', valor: janela.modelo.ordem },
            { rotulo: 'Texto inserido na evolução', valor: janela.modelo.texto, largo: true },
          ]}
          />
        </Modal>
      )}
      {(janela?.tipo === 'novo' || janela?.tipo === 'editar') && (
        <FormModelo modelo={janela.modelo || null} proximaOrdem={proximaOrdem} onFechar={fechar} />
      )}
      {janela?.tipo === 'situacao' && <MudarSituacao modelo={janela.modelo} onFechar={fechar} />}
    </Page>
  );
}
