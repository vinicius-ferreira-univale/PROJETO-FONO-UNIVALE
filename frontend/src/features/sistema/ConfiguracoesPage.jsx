import { useState } from 'react';
import {
  Alert, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, LoadingState, Page, PageHeader, Textarea, useToast,
} from '../../components/ui';
import { dataHora, telefone } from '../../lib/format';
import { useConfiguracoes, useSalvarConfiguracao } from './api';

const AJUDA = {
  drive_pasta_raiz_id: 'Cole o link da pasta do Drive institucional (ou só o código dela). O sistema guarda o código.',
  vivver_url: 'Ex.: https://… — abre numa nova aba ao lado do botão "Copiar evolução".',
};

// Ordem das seções na tela (as chaves vêm do catálogo do backend com o grupo de cada uma).
const ORDEM_GRUPOS = ['Identidade visual', 'Suporte técnico', 'Créditos do desenvolvimento', 'Integrações'];
const DESCRICAO_GRUPO = {
  'Identidade visual': 'Logomarcas por link externo (endereço da imagem). Aparecem na entrada, no menu, em "Sobre" e nas impressões.',
  'Suporte técnico': 'Contato de quem recebe os chamados. Aparece na entrada (para quem não consegue entrar) e em "Sobre e suporte".',
  'Créditos do desenvolvimento': 'Página "Sobre e suporte": curso de Sistemas de Informação, professores e alunos envolvidos.',
  Integrações: 'Google Drive e Vivver.',
};

/** Prévia da logomarca a partir do link digitado (antes de salvar). */
function PreviaImagem({ url }) {
  const [falhou, setFalhou] = useState(false);
  const [ultima, setUltima] = useState(url);
  if (url !== ultima) { setUltima(url); setFalhou(false); }
  if (!/^https?:\/\/\S+$/i.test(url || '')) return null;
  return (
    <div className="flex min-h-20 items-center justify-center rounded-lg border border-dashed border-borda bg-white p-3">
      {falhou
        ? <p className="text-sm text-perigo">Não foi possível abrir esta imagem. Confira se o link leva direto à imagem (termina em .png, .jpg ou .svg).</p>
        : <img src={url} alt="Prévia da logomarca" referrerPolicy="no-referrer" className="max-h-20 max-w-full object-contain" onError={() => setFalhou(true)} />}
    </div>
  );
}

function ItemConfiguracao({ item }) {
  const inicial = item.tipo === 'telefone' && item.valor ? telefone(item.valor) : (item.valor || '');
  const [valor, setValor] = useState(inicial);
  const [erro, setErro] = useState(null);
  const salvar = useSalvarConfiguracao();
  const toast = useToast();
  const alterado = valor.trim() !== inicial;
  const multilinha = item.tipo === 'multilinha';

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ chave: item.chave, valor });
      setValor(item.tipo === 'telefone' ? telefone(r.data.valor) : r.data.valor);
      toast.sucesso(r.message);
    } catch (e) {
      setErro(e.porCampo?.valor || e.message);
    }
  }

  const props = { value: valor, onChange: (e) => setValor(e.target.value), maxLength: 1000, autoComplete: 'off' };
  return (
    <form onSubmit={enviar} className="flex flex-col gap-3 border-b border-borda py-4 first:pt-0 last:border-0 last:pb-0">
      <Field rotulo={item.rotulo} erro={erro} ajuda={AJUDA[item.chave] || item.descricao}>
        {multilinha
          ? <Textarea {...props} rows={5} />
          : (
            <Input
              {...props}
              spellCheck={item.tipo === 'texto'}
              type={item.tipo === 'email' ? 'email' : 'text'}
              inputMode={{ email: 'email', telefone: 'tel', url: 'url', imagem: 'url' }[item.tipo]}
              placeholder={item.tipo === 'imagem' ? 'https://…/logo.png' : undefined}
            />
          )}
      </Field>
      {item.tipo === 'imagem' && <PreviaImagem url={valor.trim()} />}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-texto-suave">
          {item.data_hora_alteracao
            ? `Alterado por ${item.alterado_por || '—'} em ${dataHora(item.data_hora_alteracao)}`
            : 'Ainda não configurado.'}
        </p>
        <Button type="submit" tamanho="sm" carregando={salvar.isPending} disabled={!alterado || !valor.trim()}>Salvar</Button>
      </div>
    </form>
  );
}

export default function ConfiguracoesPage() {
  const consulta = useConfiguracoes();
  const lista = consulta.data || [];
  const grupos = [...new Set([...ORDEM_GRUPOS, ...lista.map((i) => i.grupo || 'Outras')])]
    .map((g) => ({ grupo: g, itens: lista.filter((i) => (i.grupo || 'Outras') === g) }))
    .filter((g) => g.itens.length);

  return (
    <Page>
      <PageHeader titulo="Configurações" descricao="Ajustes gerais da clínica. Cada alteração fica registrada com quem alterou e quando." />
      {consulta.isPending && <LoadingState />}
      {consulta.isError && <Alert tom="perigo" titulo="Não foi possível carregar">{consulta.error.message}</Alert>}
      {consulta.isSuccess && lista.length === 0 && <Card><EmptyState titulo="Nenhuma configuração disponível" /></Card>}
      <div className="flex flex-col gap-4">
        {grupos.map((g) => (
          <Card key={g.grupo} retratil chave={`configuracoes-${g.grupo}`}>
            <CardHeader titulo={g.grupo} descricao={DESCRICAO_GRUPO[g.grupo]} />
            <CardBody>
              {g.itens.map((item) => <ItemConfiguracao key={item.chave} item={item} />)}
            </CardBody>
          </Card>
        ))}
      </div>
    </Page>
  );
}
