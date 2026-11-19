import { useState } from 'react';
import {
  Alert, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, LoadingState, Page, PageHeader, Select, Textarea, useToast,
} from '../../components/ui';
import { dataHora, telefone } from '../../lib/format';
import { cn } from '../../lib/cn';
import { useConfiguracoes, useSalvarConfiguracao } from './api';
import { FundoLogin, estiloLogin } from './FundoLogin';
import { NOME_APLICACAO_PADRAO, NOME_CLINICA_PADRAO } from './identidade';

const AJUDA = {
  drive_pasta_raiz_id: 'Cole o link da pasta do Drive institucional (ou só o código dela). O sistema guarda o código.',
  vivver_url: 'Ex.: https://… — abre numa nova aba ao lado do botão "Copiar evolução".',
};

// Ordem das seções na tela (as chaves vêm do catálogo do backend com o grupo de cada uma).
const ORDEM_GRUPOS = ['Identidade visual', 'Tela de entrada', 'Suporte técnico', 'Créditos do desenvolvimento', 'Integrações'];
const DESCRICAO_GRUPO = {
  'Tela de entrada': 'Fundo da página de login (cor, modelo de cores ou imagem com desfoque) e o estilo do quadro. A prévia usa o que já está salvo.',
  'Identidade visual': 'Nome do sistema e da clínica e logomarcas por link externo (endereço da imagem). Aparecem na entrada, no menu, em "Sobre" e nas impressões.',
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

/** Prévia da tela de entrada com o que está salvo. */
function PreviaLogin({ itens }) {
  const cfg = Object.fromEntries(itens.map((i) => [i.chave, i.valor]));
  const visual = estiloLogin(cfg);
  return (
    <div className="relative mb-4 flex h-56 items-center justify-center overflow-hidden rounded-xl border border-borda bg-fundo">
      <FundoLogin cfg={cfg} />
      <div className="relative flex w-48 flex-col items-center gap-2">
        <p className={cn('text-sm font-semibold', visual.textoClaro && 'text-white drop-shadow')}>Prévia da entrada</p>
        <div className={cn('w-full rounded-xl border border-borda bg-superficie p-3 shadow-cartao', visual.classeCartao)}>
          <div className="mb-2 h-6 rounded-md border border-borda bg-superficie" />
          <div className="mb-2 h-6 rounded-md border border-borda bg-superficie" />
          <div className="h-6 rounded-md bg-primaria" />
        </div>
      </div>
    </div>
  );
}

const PADROES = { nome_aplicacao: NOME_APLICACAO_PADRAO, nome_clinica: NOME_CLINICA_PADRAO };

export function ItemConfiguracao({ item }) {
  // Segredo (ADR-32): a API nunca devolve o valor; o campo começa vazio e só é enviado se for preenchido de novo.
  const inicial = item.secreta ? '' : (item.tipo === 'telefone' && item.valor ? telefone(item.valor) : (item.valor || ''));
  const [valor, setValor] = useState(inicial);
  const [erro, setErro] = useState(null);
  const salvar = useSalvarConfiguracao();
  const toast = useToast();
  const alterado = valor.trim() !== inicial;
  const multilinha = item.tipo === 'multilinha';
  const dicaSegredo = item.configurado ? 'Configurado ✓ — cole de novo só para trocar' : 'Ainda não configurado';
  let campo;
  if (item.secreta) {
    campo = multilinha
      ? <Textarea {...props} rows={5} maxLength={6000} placeholder={dicaSegredo} spellCheck={false} className="font-mono text-xs" />
      : <Input {...props} type="password" placeholder={dicaSegredo} spellCheck={false} />;
  } else if (item.tipo === 'opcoes') {
    campo = <Select value={valor} onChange={(e) => setValor(e.target.value)} opcoes={item.opcoes} vazio="Escolha…" />;
  } else if (item.tipo === 'cor') {
    campo = (
      <div className="flex items-center gap-3">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(valor) ? valor : '#1d4ed8'} onChange={(e) => setValor(e.target.value)} className="h-11 w-16 cursor-pointer rounded-lg border border-borda bg-superficie p-1" aria-label={item.rotulo} />
        <Input value={valor} onChange={(e) => setValor(e.target.value)} maxLength={7} placeholder="#1d4ed8" className="w-32 font-mono" spellCheck={false} />
      </div>
    );
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    try {
      const r = await salvar.mutateAsync({ chave: item.chave, valor });
      setValor(item.secreta ? '' : (item.tipo === 'telefone' ? telefone(r.data.valor) : r.data.valor));
      toast.sucesso(r.message);
    } catch (e) {
      setErro(e.porCampo?.valor || e.message);
    }
  }

  const props = { value: valor, onChange: (e) => setValor(e.target.value), maxLength: 1000, autoComplete: 'off' };
  return (
    <form onSubmit={enviar} className="flex flex-col gap-3 border-b border-borda py-4 first:pt-0 last:border-0 last:pb-0">
      <Field rotulo={item.rotulo} erro={erro} ajuda={AJUDA[item.chave] || item.descricao}>
        {campo || (multilinha
          ? <Textarea {...props} rows={5} />
          : (
            <Input
              {...props}
              spellCheck={item.tipo === 'texto'}
              type={item.tipo === 'email' ? 'email' : 'text'}
              inputMode={{ email: 'email', telefone: 'tel', url: 'url', imagem: 'url' }[item.tipo]}
              placeholder={item.tipo === 'imagem' ? 'https://…/logo.png' : PADROES[item.chave]}
            />
          ))}
      </Field>
      {item.tipo === 'imagem' && <PreviaImagem url={valor.trim()} />}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-texto-suave">
          {item.data_hora_alteracao
            ? `${item.secreta ? 'Guardado (cifrado)' : 'Alterado'} por ${item.alterado_por || '—'} em ${dataHora(item.data_hora_alteracao)}`
            : 'Ainda não configurado.'}
        </p>
        <Button type="submit" tamanho="sm" carregando={salvar.isPending} disabled={!alterado || !valor.trim()}>Salvar</Button>
      </div>
    </form>
  );
}

export default function ConfiguracoesPage() {
  const consulta = useConfiguracoes();
  // Chaves técnicas (Google Drive) ficam na tela Técnico.
  const lista = (consulta.data || []).filter((i) => !i.tecnico);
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
              {g.grupo === 'Tela de entrada' && <PreviaLogin itens={g.itens} />}
              {g.itens.map((item) => <ItemConfiguracao key={item.chave} item={item} />)}
            </CardBody>
          </Card>
        ))}
      </div>
    </Page>
  );
}
