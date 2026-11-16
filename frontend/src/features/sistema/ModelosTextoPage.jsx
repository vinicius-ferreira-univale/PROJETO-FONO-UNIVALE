import { useState } from 'react';
import {
  Alert, Badge, Button, Card, Checkbox, EmptyState, Field, Input, LoadingState, Modal, Page, PageHeader, Textarea, useToast,
} from '../../components/ui';
import { SITUACAO_CADASTRO } from '../../lib/dominio';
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

export default function ModelosTextoPage() {
  const consulta = useModelosTexto(true);
  const [editando, setEditando] = useState(null); // null | 'novo' | modelo
  const lista = consulta.data || [];
  const proximaOrdem = lista.reduce((max, m) => Math.max(max, m.ordem), 0) + 1;

  return (
    <Page>
      <PageHeader
        titulo="Modelos de texto"
        descricao="Textos-padrão que viram botões na tela da evolução, na ordem abaixo."
        acoes={<Button onClick={() => setEditando('novo')}>Novo modelo</Button>}
      />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && (
        <Card><EmptyState titulo="Nenhum modelo cadastrado" descricao='Comece por "FALTOU" e "CANCELADO".' /></Card>
      )}
      {lista.length > 0 && (
        <ul className="flex flex-col gap-2">
          {lista.map((m) => (
            <li key={m.id_modelo_texto}>
              <button
                type="button"
                onClick={() => setEditando(m)}
                className="flex w-full items-start gap-3 rounded-xl border border-borda bg-superficie p-4 text-left hover:border-primaria/50"
              >
                <span className="w-8 shrink-0 pt-1 text-sm tabular-nums text-texto-suave">{m.ordem}</span>
                <span className="min-w-0 flex-1">
                  <span className="inline-flex rounded-lg border border-primaria/40 bg-primaria-suave px-3 py-1 text-sm font-medium text-primaria">{m.nome_botao}</span>
                  <span className="mt-2 block line-clamp-2 text-sm text-texto-suave">{m.texto}</span>
                </span>
                <Badge tom={SITUACAO_CADASTRO[m.situacao]?.tom}>{SITUACAO_CADASTRO[m.situacao]?.rotulo}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
      {editando && (
        <FormModelo modelo={editando === 'novo' ? null : editando} proximaOrdem={proximaOrdem} onFechar={() => setEditando(null)} />
      )}
    </Page>
  );
}
